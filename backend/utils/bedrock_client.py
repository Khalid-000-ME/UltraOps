"""
Shared Bedrock client utility for all agents
"""

import boto3
import json
import logging
import os

logger = logging.getLogger(__name__)

class BedrockClient:
    def __init__(self):
        """Initialize Bedrock client"""
        self.client = boto3.client(
            'bedrock-runtime',
            region_name=os.getenv('AWS_REGION', 'us-east-1')
        )
        self.model_id = os.getenv('BEDROCK_MODEL_ID', 'amazon.nova-pro-v1:0')
    
    async def call_model(self, prompt: str, max_tokens: int = 2000, temperature: float = 0.7) -> str:
        """
        Call AWS Bedrock model with automatic format detection
        Supports both Amazon Nova and Anthropic Claude models
        """
        try:
            # Check if using Amazon Nova model
            if 'amazon.nova' in self.model_id:
                body = {
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "text": prompt
                                }
                            ]
                        }
                    ],
                    "inferenceConfig": {
                        "maxTokens": max_tokens,
                        "temperature": temperature
                    }
                }
            elif 'anthropic.claude' in self.model_id:
                # Anthropic Claude format
                body = {
                    "anthropic_version": "bedrock-2023-05-31",
                    "max_tokens": max_tokens,
                    "temperature": temperature,
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ]
                }
            else:
                # Default to Nova format for unknown models
                body = {
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "text": prompt
                                }
                            ]
                        }
                    ],
                    "inferenceConfig": {
                        "maxTokens": max_tokens,
                        "temperature": temperature
                    }
                }
            
            response = self.client.invoke_model(
                modelId=self.model_id,
                body=json.dumps(body)
            )
            
            response_body = json.loads(response['body'].read())
            
            # Handle different response formats
            if 'amazon.nova' in self.model_id:
                # Nova response format: output.message.content[0].text
                try:
                    return response_body['output']['message']['content'][0]['text']
                except KeyError:
                    # Fallback: try alternative Nova format
                    try:
                        return response_body['content'][0]['text']
                    except KeyError:
                        # Debug: log the actual response structure
                        logger.error(f"Unexpected Nova response format: {response_body}")
                        raise ValueError(f"Unexpected Nova response format: {response_body}")
            elif 'anthropic.claude' in self.model_id:
                return response_body['content'][0]['text']
            else:
                # Try Nova format first, fallback to Claude
                try:
                    return response_body['output']['message']['content'][0]['text']
                except KeyError:
                    return response_body['content'][0]['text']
            
        except Exception as e:
            logger.error(f"Bedrock API error with model {self.model_id}: {str(e)}")
            raise e

# Global instance
bedrock_client = BedrockClient()
