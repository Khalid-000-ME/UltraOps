"""
Orchestrator Agent - Central coordinator for all specialized agents
"""

import boto3
import json
import logging
import uuid
from typing import Dict, Any, List
from datetime import datetime
import os

from .alert_agent import AlertAgent
from .ticket_agent import TicketAgent
from .rmm_agent import RMMAgent
from .scripting_agent import ScriptingAgent
from .knowledge_agent import KnowledgeAgent
from working_aws_analyzer import WorkingAWSAnalyzer

logger = logging.getLogger(__name__)

class OrchestratorAgent:
    def __init__(self):
        """Initialize the orchestrator with all specialized agents"""
        # Initialize AWS analyzer
        try:
            self.aws_analyzer = WorkingAWSAnalyzer(region_name=os.getenv('AWS_REGION', 'us-west-2'))
            logger.info("AWS Analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize AWS Analyzer: {e}")
            self.aws_analyzer = None
        
        # Initialize all specialized agents
        self.agents = {
            'alert': AlertAgent(),
            'ticket': TicketAgent(),
            'rmm': RMMAgent(),
            'scripting': ScriptingAgent(),
            'knowledge': KnowledgeAgent()
        }
        
        # Session storage (in-memory for MVP)
        self.sessions = {}
        
        logger.info("Orchestrator Agent initialized with all specialized agents")
    
    def create_session(self) -> str:
        """Create a new session and return session ID"""
        session_id = str(uuid.uuid4())
        self.sessions[session_id] = {
            'created_at': datetime.now().isoformat(),
            'context': {},
            'history': []
        }
        return session_id
    
    def get_session(self, session_id: str) -> Dict[str, Any]:
        """Get session data"""
        if session_id not in self.sessions:
            raise ValueError(f"Session {session_id} not found")
        return self.sessions[session_id]
    
    def delete_session(self, session_id: str) -> bool:
        """Delete a session"""
        if session_id in self.sessions:
            del self.sessions[session_id]
            return True
        return False
    
    async def process_request(self, message: str, session_id: str, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Main orchestration logic:
        1. Analyze user intent
        2. Route to appropriate agent(s)
        3. Aggregate responses
        4. Generate user-friendly response
        """
        try:
            # Ensure session exists
            if session_id not in self.sessions:
                session_id = self.create_session()
            
            session = self.sessions[session_id]
            if context:
                session['context'].update(context)
            
            # Add message to history
            session['history'].append({
                'role': 'user',
                'content': message,
                'timestamp': datetime.now().isoformat()
            })
            
            # Analyze intent and determine required agents
            intent = await self._analyze_intent(message, session['context'])
            
            # Route to appropriate agents
            responses = {}
            for agent_name in intent['required_agents']:
                if agent_name in self.agents:
                    agent = self.agents[agent_name]
                    try:
                        responses[agent_name] = await self._call_agent(
                            agent, 
                            agent_name, 
                            intent['extracted_params']
                        )
                    except Exception as e:
                        logger.error(f"Error calling {agent_name} agent: {str(e)}")
                        responses[agent_name] = {"error": str(e)}
            
            # Synthesize final response
            final_response = await self._synthesize_response(
                message, 
                intent, 
                responses,
                session['context']
            )
            
            # Add response to history
            session['history'].append({
                'role': 'assistant',
                'content': final_response['response'],
                'timestamp': datetime.now().isoformat(),
                'agent_used': final_response['agent_used'],
                'actions': final_response.get('actions', [])
            })
            
            return final_response
            
        except Exception as e:
            logger.error(f"Orchestration error: {str(e)}")
            return {
                "response": f"I encountered an error processing your request: {str(e)}",
                "agent_used": "orchestrator",
                "actions": []
            }
    
    async def _analyze_intent(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Use Claude to analyze user intent and determine required agents"""
        
        prompt = f"""
        You are an AI orchestrator for an MSP (Managed Service Provider) operations system. 
        Analyze this user request and determine which specialized agents should handle it.

        Available agents:
        - alert: Handles IT alerts, monitoring, severity classification, correlation
        - ticket: Manages service tickets, categorization, assignments, solutions
        - rmm: Remote monitoring & management, device health, performance metrics
        - scripting: Generates and validates PowerShell, Bash, Python scripts
        - knowledge: Searches knowledge base, documentation, best practices

        User message: "{message}"
        Current context: {json.dumps(context)}

        Respond with a JSON object containing:
        {{
            "primary_intent": "brief description of what user wants",
            "required_agents": ["list", "of", "agent", "names"],
            "extracted_params": {{
                "key": "value pairs of extracted parameters"
            }},
            "confidence": 0.95
        }}

        Examples:
        - "Show me critical alerts" -> {{"primary_intent": "view critical alerts", "required_agents": ["alert"], "extracted_params": {{"severity": "critical"}}}}
        - "Create a script to restart IIS" -> {{"primary_intent": "generate IIS restart script", "required_agents": ["scripting"], "extracted_params": {{"description": "restart IIS", "language": "powershell"}}}}
        - "What's the health of server ABC-01?" -> {{"primary_intent": "check server health", "required_agents": ["rmm"], "extracted_params": {{"device_id": "ABC-01"}}}}
        """
        
        try:
            response = await self._call_bedrock(prompt)
            # Parse JSON response
            intent_data = json.loads(response)
            return intent_data
        except Exception as e:
            logger.error(f"Intent analysis error: {str(e)}")
            # Fallback to knowledge agent for general queries
            return {
                "primary_intent": "general query",
                "required_agents": ["knowledge"],
                "extracted_params": {"query": message},
                "confidence": 0.5
            }
    
    async def _call_agent(self, agent, agent_name: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """Call a specific agent with parameters"""
        
        if agent_name == "alert":
            if "severity" in params:
                return await agent.get_alerts_by_severity(params["severity"])
            elif "alert_data" in params:
                return await agent.analyze_alert(params["alert_data"])
            else:
                return await agent.get_all_alerts()
        
        elif agent_name == "ticket":
            if "ticket_content" in params:
                return await agent.categorize_ticket(params["ticket_content"])
            elif "client_id" in params:
                return await agent.get_tickets_by_client(params["client_id"])
            else:
                return await agent.get_all_tickets()
        
        elif agent_name == "rmm":
            if "device_id" in params:
                return await agent.monitor_device(params["device_id"])
            else:
                return await agent.get_all_devices()
        
        elif agent_name == "scripting":
            if "description" in params and "language" in params:
                return await agent.generate_script(params["description"], params["language"])
            else:
                return await agent.get_script_library()
        
        elif agent_name == "knowledge":
            if "query" in params:
                return await agent.search(params["query"])
            else:
                return {"documents": [], "message": "No query provided"}
        
        else:
            return {"error": f"Unknown agent: {agent_name}"}
    
    async def _synthesize_response(self, message: str, intent: Dict[str, Any], 
                                 responses: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Combine agent responses into a coherent user response"""
        
        # Determine primary agent used
        primary_agent = intent['required_agents'][0] if intent['required_agents'] else 'orchestrator'
        
        # Create synthesis prompt
        prompt = f"""
        You are an AI assistant for MSP operations. Synthesize the following agent responses into a helpful, conversational response for the user.

        User's original request: "{message}"
        Intent: {intent['primary_intent']}
        
        Agent responses:
        {json.dumps(responses, indent=2)}

        Create a natural, helpful response that:
        1. Directly addresses the user's request
        2. Summarizes key information from agent responses
        3. Suggests next actions if appropriate
        4. Is conversational and professional

        If there are errors in agent responses, acknowledge them and suggest alternatives.
        Keep the response concise but informative.
        """
        
        try:
            synthesized_response = await self._call_bedrock(prompt)
            
            # Determine if any UI components should be generated
            actions = []
            if responses and not any("error" in resp for resp in responses.values()):
                actions = self._suggest_ui_components(intent, responses)
            
            return {
                "response": synthesized_response,
                "agent_used": primary_agent,
                "actions": actions
            }
            
        except Exception as e:
            logger.error(f"Response synthesis error: {str(e)}")
            return {
                "response": "I processed your request but encountered an issue generating the response. Please try rephrasing your question.",
                "agent_used": primary_agent,
                "actions": []
            }
    
    def _suggest_ui_components(self, intent: Dict[str, Any], responses: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Suggest UI components based on intent and responses"""
        actions = []
        
        primary_intent = intent.get('primary_intent', '').lower()
        
        if 'alert' in intent['required_agents']:
            actions.append({
                "type": "create_component",
                "componentType": "AlertDashboard",
                "data": responses.get('alert', {}),
                "description": "Interactive alert management dashboard"
            })
        
        if 'ticket' in intent['required_agents']:
            actions.append({
                "type": "create_component", 
                "componentType": "TicketManager",
                "data": responses.get('ticket', {}),
                "description": "Ticket management interface"
            })
        
        if 'rmm' in intent['required_agents']:
            actions.append({
                "type": "create_component",
                "componentType": "DeviceMonitor", 
                "data": responses.get('rmm', {}),
                "description": "Device health monitoring dashboard"
            })
        
        if 'scripting' in intent['required_agents']:
            actions.append({
                "type": "create_component",
                "componentType": "ScriptExecutor",
                "data": responses.get('scripting', {}),
                "description": "Script generation and execution interface"
            })
        
        return actions
    
    async def _call_bedrock(self, prompt: str) -> str:
        """Call AWS Bedrock model using working analyzer"""
        if not self.aws_analyzer:
            raise Exception("AWS Analyzer not available")
        
        # Use asyncio to run the synchronous method in a thread pool
        import asyncio
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, self.aws_analyzer.analyze_text, prompt)
        
        if result['success']:
            return result['response']
        else:
            raise Exception(result.get('error', 'Unknown error'))
