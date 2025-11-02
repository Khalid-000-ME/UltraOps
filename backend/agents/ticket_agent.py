"""
Ticket Management Agent - Handles service ticket lifecycle and automation
"""

import boto3
import json
import logging
import asyncio
from typing import Dict, Any, List
from datetime import datetime, timedelta
import os
from working_aws_analyzer import WorkingAWSAnalyzer

logger = logging.getLogger(__name__)

class TicketAgent:
    def __init__(self):
        """Initialize Ticket Agent with AWS Bedrock"""
        try:
            self.aws_analyzer = WorkingAWSAnalyzer(region_name=os.getenv('AWS_REGION', 'us-east-1'))
            logger.info("Ticket Agent AWS Analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize AWS Analyzer: {e}")
            self.aws_analyzer = None
        
        # Sample ticket data for MVP
        self.sample_tickets = [
            {
                "id": "ticket-001",
                "title": "Email not working for client ABC Corp",
                "description": "Client reports cannot send or receive emails since this morning. Affects 15 users.",
                "category": "email",
                "priority": "high",
                "status": "open",
                "clientId": "client-abc-corp",
                "assignedTo": None,
                "createdAt": "2025-01-15T09:00:00Z",
                "updatedAt": "2025-01-15T09:00:00Z",
                "suggestedSolutions": []
            },
            {
                "id": "ticket-002", 
                "title": "Slow network performance at XYZ Office",
                "description": "Users reporting slow internet and file transfer speeds. Started yesterday afternoon.",
                "category": "network",
                "priority": "medium",
                "status": "in-progress",
                "clientId": "client-xyz-office",
                "assignedTo": "tech-john",
                "createdAt": "2025-01-14T15:30:00Z",
                "updatedAt": "2025-01-15T08:00:00Z",
                "suggestedSolutions": ["Check bandwidth utilization", "Restart network equipment"]
            },
            {
                "id": "ticket-003",
                "title": "Printer offline in accounting department",
                "description": "HP LaserJet printer showing offline status. Cannot print invoices.",
                "category": "hardware",
                "priority": "normal",
                "status": "resolved",
                "clientId": "client-abc-corp",
                "assignedTo": "tech-sarah",
                "createdAt": "2025-01-14T11:00:00Z",
                "updatedAt": "2025-01-14T16:30:00Z",
                "suggestedSolutions": ["Restart print spooler", "Check network connectivity"]
            },
            {
                "id": "ticket-004",
                "title": "Password reset request for new employee",
                "description": "New employee John Smith needs Active Directory account and password setup.",
                "category": "access",
                "priority": "normal",
                "status": "open",
                "clientId": "client-def-inc",
                "assignedTo": None,
                "createdAt": "2025-01-15T10:15:00Z",
                "updatedAt": "2025-01-15T10:15:00Z",
                "suggestedSolutions": ["Create AD account", "Set temporary password", "Enable account"]
            }
        ]
        
        logger.info("Ticket Agent initialized")
    
    async def categorize_ticket(self, ticket_content: str) -> Dict[str, Any]:
        """
        Automatically categorize ticket and assign priority based on content
        """
        try:
            prompt = f"""
            You are an expert IT service desk analyst. Analyze this ticket and provide:
            1. Category classification
            2. Priority assignment based on business impact
            3. Suggested solutions from knowledge base
            4. Estimated resolution time
            5. Required skills/expertise

            Ticket Content: "{ticket_content}"

            Available categories: email, network, hardware, software, security, access, backup, server, database, phone

            Priority levels:
            - urgent: Business critical, major outage affecting many users
            - high: Significant impact, affects department or key systems  
            - normal: Standard request, affects individual users
            - low: Minor issue, cosmetic problems, enhancement requests

            Respond in JSON format:
            {{
                "category": "category_name",
                "priority": "urgent|high|normal|low",
                "confidence": 0.95,
                "reasoning": "explanation of categorization",
                "suggested_solutions": ["solution1", "solution2", "solution3"],
                "estimated_resolution": "time estimate",
                "required_skills": ["skill1", "skill2"],
                "escalation_needed": true/false,
                "business_impact": "description of impact"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            analysis = json.loads(response)
            
            # Add SLA information based on priority
            analysis["sla"] = self._get_sla_for_priority(analysis["priority"])
            
            return analysis
            
        except Exception as e:
            logger.error(f"Ticket categorization error: {str(e)}")
            return {
                "error": str(e),
                "category": "unknown",
                "priority": "normal"
            }
    
    async def suggest_solution(self, ticket_id: str) -> Dict[str, Any]:
        """
        Suggest solutions for a specific ticket based on knowledge base
        """
        try:
            # Find the ticket
            ticket = next((t for t in self.sample_tickets if t["id"] == ticket_id), None)
            if not ticket:
                return {"error": "Ticket not found"}
            
            prompt = f"""
            You are an expert IT support technician. Provide detailed solution steps for this ticket.

            Ticket Details:
            Title: {ticket["title"]}
            Description: {ticket["description"]}
            Category: {ticket["category"]}
            Priority: {ticket["priority"]}

            Provide:
            1. Step-by-step troubleshooting guide
            2. Alternative solutions if primary fails
            3. Prevention recommendations
            4. Knowledge base articles to reference

            Respond in JSON format:
            {{
                "primary_solution": {{
                    "steps": [
                        {{
                            "step_number": 1,
                            "description": "detailed step description",
                            "command": "specific command if applicable",
                            "expected_result": "what should happen"
                        }}
                    ],
                    "estimated_time": "time to complete",
                    "success_probability": 0.85
                }},
                "alternative_solutions": [
                    {{
                        "title": "Alternative approach",
                        "steps": ["step1", "step2"],
                        "when_to_use": "conditions for this approach"
                    }}
                ],
                "prevention_tips": ["tip1", "tip2"],
                "related_articles": ["KB001", "KB002"],
                "escalation_criteria": "when to escalate"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            solution = json.loads(response)
            solution["ticket_id"] = ticket_id
            solution["confidence"] = 0.85
            
            return solution
            
        except Exception as e:
            logger.error(f"Solution suggestion error: {str(e)}")
            return {"error": str(e)}
    
    async def assign_technician(self, ticket_id: str) -> Dict[str, Any]:
        """
        Intelligently assign ticket to best available technician
        """
        try:
            # Find the ticket
            ticket = next((t for t in self.sample_tickets if t["id"] == ticket_id), None)
            if not ticket:
                return {"error": "Ticket not found"}
            
            # Sample technician data (in production, this would come from HR/scheduling system)
            technicians = [
                {
                    "id": "tech-john",
                    "name": "John Smith",
                    "skills": ["network", "hardware", "server"],
                    "current_load": 3,
                    "max_capacity": 8,
                    "availability": "available",
                    "experience_level": "senior"
                },
                {
                    "id": "tech-sarah", 
                    "name": "Sarah Johnson",
                    "skills": ["email", "software", "access", "security"],
                    "current_load": 2,
                    "max_capacity": 6,
                    "availability": "available",
                    "experience_level": "intermediate"
                },
                {
                    "id": "tech-mike",
                    "name": "Mike Wilson", 
                    "skills": ["database", "server", "backup"],
                    "current_load": 5,
                    "max_capacity": 7,
                    "availability": "busy",
                    "experience_level": "expert"
                }
            ]
            
            prompt = f"""
            Assign the best technician for this ticket based on skills, availability, and workload.

            Ticket:
            Category: {ticket["category"]}
            Priority: {ticket["priority"]}
            Title: {ticket["title"]}

            Available Technicians:
            {json.dumps(technicians, indent=2)}

            Consider:
            1. Skill match with ticket category
            2. Current workload vs capacity
            3. Experience level for ticket priority
            4. Availability status

            Respond in JSON format:
            {{
                "recommended_technician": {{
                    "id": "tech-id",
                    "name": "technician name",
                    "match_score": 0.95,
                    "reasoning": "why this technician is best suited"
                }},
                "alternative_options": [
                    {{
                        "id": "tech-id-2",
                        "name": "name",
                        "match_score": 0.75,
                        "reasoning": "backup option reasoning"
                    }}
                ],
                "assignment_confidence": 0.90
            }}
            """
            
            response = await self._call_bedrock(prompt)
            assignment = json.loads(response)
            
            # Update ticket assignment (in production, this would update database)
            for ticket in self.sample_tickets:
                if ticket["id"] == ticket_id:
                    ticket["assignedTo"] = assignment["recommended_technician"]["id"]
                    ticket["updatedAt"] = datetime.now().isoformat()
                    break
            
            return assignment
            
        except Exception as e:
            logger.error(f"Technician assignment error: {str(e)}")
            return {"error": str(e)}
    
    async def generate_response(self, ticket_id: str, response_type: str = "update") -> Dict[str, Any]:
        """
        Generate professional response for ticket communication
        """
        try:
            # Find the ticket
            ticket = next((t for t in self.sample_tickets if t["id"] == ticket_id), None)
            if not ticket:
                return {"error": "Ticket not found"}
            
            prompt = f"""
            Generate a professional {response_type} response for this support ticket.

            Ticket Details:
            Title: {ticket["title"]}
            Description: {ticket["description"]}
            Status: {ticket["status"]}
            Priority: {ticket["priority"]}

            Response types:
            - acknowledgment: Initial response acknowledging receipt
            - update: Progress update for client
            - resolution: Final resolution notification
            - escalation: Escalation notification

            Generate a professional, empathetic response that:
            1. Addresses the client's concern
            2. Provides clear next steps
            3. Sets appropriate expectations
            4. Maintains professional tone

            Respond in JSON format:
            {{
                "subject": "email subject line",
                "body": "professional response body",
                "tone": "professional|empathetic|urgent",
                "next_steps": ["step1", "step2"],
                "estimated_completion": "time estimate if applicable"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Response generation error: {str(e)}")
            return {"error": str(e)}
    
    async def get_tickets_by_client(self, client_id: str) -> Dict[str, Any]:
        """Get all tickets for a specific client"""
        try:
            client_tickets = [
                ticket for ticket in self.sample_tickets 
                if ticket["clientId"] == client_id
            ]
            
            # Calculate client statistics
            stats = {
                "total_tickets": len(client_tickets),
                "open_tickets": len([t for t in client_tickets if t["status"] == "open"]),
                "in_progress": len([t for t in client_tickets if t["status"] == "in-progress"]),
                "resolved": len([t for t in client_tickets if t["status"] == "resolved"]),
                "avg_resolution_time": "2.5 hours"  # Simplified calculation
            }
            
            return {
                "tickets": client_tickets,
                "client_id": client_id,
                "statistics": stats,
                "summary": f"Client has {stats['total_tickets']} total tickets, {stats['open_tickets']} open"
            }
            
        except Exception as e:
            logger.error(f"Error getting client tickets: {str(e)}")
            return {"error": str(e), "tickets": []}
    
    async def get_all_tickets(self) -> Dict[str, Any]:
        """Get all tickets with summary statistics"""
        try:
            # Calculate statistics
            stats = {
                "total": len(self.sample_tickets),
                "by_status": {},
                "by_priority": {},
                "by_category": {},
                "unassigned": 0
            }
            
            for ticket in self.sample_tickets:
                # Count by status
                status = ticket["status"]
                stats["by_status"][status] = stats["by_status"].get(status, 0) + 1
                
                # Count by priority
                priority = ticket["priority"]
                stats["by_priority"][priority] = stats["by_priority"].get(priority, 0) + 1
                
                # Count by category
                category = ticket["category"]
                stats["by_category"][category] = stats["by_category"].get(category, 0) + 1
                
                # Count unassigned
                if not ticket["assignedTo"]:
                    stats["unassigned"] += 1
            
            return {
                "tickets": self.sample_tickets,
                "statistics": stats,
                "summary": f"Total: {stats['total']} tickets, {stats['unassigned']} unassigned"
            }
            
        except Exception as e:
            logger.error(f"Error getting all tickets: {str(e)}")
            return {"error": str(e), "tickets": []}
    
    def _get_sla_for_priority(self, priority: str) -> Dict[str, Any]:
        """Get SLA requirements based on priority level"""
        sla_matrix = {
            "urgent": {
                "response_time": "15 minutes",
                "resolution_time": "4 hours",
                "escalation_time": "1 hour"
            },
            "high": {
                "response_time": "1 hour", 
                "resolution_time": "8 hours",
                "escalation_time": "4 hours"
            },
            "normal": {
                "response_time": "4 hours",
                "resolution_time": "24 hours", 
                "escalation_time": "12 hours"
            },
            "low": {
                "response_time": "8 hours",
                "resolution_time": "72 hours",
                "escalation_time": "24 hours"
            }
        }
        
        return sla_matrix.get(priority, sla_matrix["normal"])
    
    async def _call_bedrock(self, prompt: str) -> str:
        """Call AWS Bedrock model using working analyzer"""
        if not self.aws_analyzer:
            raise Exception("AWS Analyzer not available")
        
        # Use asyncio to run the synchronous method in a thread pool
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, self.aws_analyzer.analyze_text, prompt)
        
        if result['success']:
            return result['response']
        else:
            raise Exception(result.get('error', 'Unknown error'))
