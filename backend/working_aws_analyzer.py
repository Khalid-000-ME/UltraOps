"""
Working AWS Analyzer - Direct Bedrock integration for text analysis
Based on successful implementation from TrulyAI project
"""

import boto3
import json
import logging
import os
import base64
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

class WorkingAWSAnalyzer:
    def __init__(self, region_name='us-west-2'):
        """Initialize with AWS Bedrock client using ~/.aws/credentials"""
        self.region_name = region_name
        
        # Use default AWS credential chain (looks for ~/.aws/credentials first)
        # This will automatically use credentials from ~/.aws/credentials file
        self.bedrock_client = boto3.client(
            'bedrock-runtime',
            region_name=region_name
            # No explicit credentials - boto3 will use default credential chain
        )
        
        # Use working models from successful implementation
        self.text_model = "amazon.nova-lite-v1:0"  # Working model for text analysis
        self.multimodal_model = "amazon.nova-pro-v1:0"  # Better for images
        
        # For backward compatibility, set model_id to text_model
        self.model_id = self.text_model
        
        logger.info(f"AWS Analyzer initialized with model: {self.model_id} in region: {region_name}")
        logger.info("Using AWS credentials from ~/.aws/credentials file")
    
    def analyze_text(self, prompt: str) -> Dict[str, Any]:
        """
        Analyze text using Nova Lite (exact copy of working implementation)
        
        Args:
            prompt: Text prompt to analyze
            
        Returns:
            Analysis results with success status
        """
        try:
            logger.info(f"Calling converse API with model: {self.text_model}")
            response = self.bedrock_client.converse(
                modelId=self.text_model,
                messages=[{
                    "role": "user",
                    "content": [{"text": prompt}]
                }]
            )
            
            logger.info(f"Converse API response structure: {list(response.keys())}")
            logger.info(f"Response output structure: {list(response.get('output', {}).keys())}")
            
            text_response = response['output']['message']['content'][0]['text']
            logger.info(f"Extracted text response: {text_response[:100]}...")
            
            # Clean up the response - remove markdown code blocks if present
            cleaned_response = self._clean_json_response(text_response)
            logger.info(f"Cleaned response: {cleaned_response[:100]}...")
            
            return {
                'response': cleaned_response,
                'model_used': self.text_model,
                'success': True
            }
            
        except Exception as e:
            logger.error(f"Text analysis failed with error: {str(e)}")
            logger.error(f"Error type: {type(e)}")
            return {
                'response': f"Text analysis failed: {str(e)}",
                'model_used': self.text_model,
                'success': False,
                'error': str(e)
            }
    
    def _clean_json_response(self, response_text: str) -> str:
        """Clean JSON response by removing markdown code blocks and extra formatting"""
        # Remove markdown code blocks
        if response_text.strip().startswith('```json'):
            # Find the start and end of the JSON block
            start_marker = '```json'
            end_marker = '```'
            
            start_idx = response_text.find(start_marker)
            if start_idx != -1:
                start_idx += len(start_marker)
                end_idx = response_text.find(end_marker, start_idx)
                if end_idx != -1:
                    json_content = response_text[start_idx:end_idx].strip()
                    return json_content
        
        # Remove other markdown code block formats
        if response_text.strip().startswith('```'):
            lines = response_text.strip().split('\n')
            if len(lines) > 2 and lines[0].startswith('```') and lines[-1] == '```':
                # Remove first and last lines (the ``` markers)
                json_content = '\n'.join(lines[1:-1])
                return json_content
        
        # If no markdown blocks found, return as-is
        return response_text.strip()
    
    def analyze_image(self, image_path: str, prompt: str = None) -> Dict[str, Any]:
        """
        Analyze image using AWS Bedrock Nova model
        
        Args:
            image_path: Path to image file
            prompt: Optional custom prompt
            
        Returns:
            Image analysis results
        """
        try:
            if not os.path.exists(image_path):
                return {
                    "success": False,
                    "error": f"Image file not found: {image_path}",
                    "description": None
                }
            
            # Read and encode image
            with open(image_path, 'rb') as image_file:
                image_bytes = image_file.read()
            
            # Detect image format
            image_format = self._detect_image_format(image_path)
            if not image_format:
                return {
                    "success": False,
                    "error": "Unsupported image format",
                    "description": None
                }
            
            # Default prompt if none provided
            if not prompt:
                prompt = "Describe this image in detail, including objects, people, setting, colors, and any text visible."
            
            # Prepare request body for Nova model
            if 'amazon.nova' in self.model_id:
                body = {
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "image": {
                                        "format": image_format,
                                        "source": {
                                            "bytes": base64.b64encode(image_bytes).decode('utf-8')
                                        }
                                    }
                                },
                                {
                                    "text": prompt
                                }
                            ]
                        }
                    ],
                    "inferenceConfig": {
                        "maxTokens": 2000,
                        "temperature": 0.7
                    }
                }
            else:
                # Anthropic Claude format
                body = {
                    "anthropic_version": "bedrock-2023-05-31",
                    "max_tokens": 2000,
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "type": "image",
                                    "source": {
                                        "type": "base64",
                                        "media_type": f"image/{image_format}",
                                        "data": base64.b64encode(image_bytes).decode('utf-8')
                                    }
                                },
                                {
                                    "type": "text",
                                    "text": prompt
                                }
                            ]
                        }
                    ]
                }
            
            response = self.bedrock_client.invoke_model(
                modelId=self.model_id,
                body=json.dumps(body)
            )
            
            response_body = json.loads(response['body'].read())
            
            # Parse response based on model type
            if 'amazon.nova' in self.model_id:
                try:
                    description = response_body['output']['message']['content'][0]['text']
                except KeyError:
                    try:
                        description = response_body['content'][0]['text']
                    except KeyError:
                        description = str(response_body)
            else:
                description = response_body['content'][0]['text']
            
            return {
                "success": True,
                "description": description,
                "model_used": self.model_id,
                "method": "bedrock_multimodal"
            }
            
        except Exception as e:
            logger.error(f"Image analysis error: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "description": None
            }
    
    def _detect_image_format(self, image_path: str) -> Optional[str]:
        """Detect image format from file extension"""
        ext = os.path.splitext(image_path)[1].lower()
        format_map = {
            '.jpg': 'jpeg',
            '.jpeg': 'jpeg',
            '.png': 'png',
            '.webp': 'webp',
            '.bmp': 'bmp',
            '.gif': 'gif'
        }
        return format_map.get(ext)
