"""
Alert Management Agent - Handles IT alerts, monitoring, and classification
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

class AlertAgent:
    def __init__(self):
        """Initialize Alert Agent with AWS Bedrock"""
        try:
            self.aws_analyzer = WorkingAWSAnalyzer(region_name=os.getenv('AWS_REGION', 'us-east-1'))
            logger.info("Alert Agent AWS Analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize AWS Analyzer: {e}")
            self.aws_analyzer = None
        
        # Sample alert data for MVP (in production, this would come from monitoring systems)
        self.sample_alerts = [
            {
                "id": "alert-001",
                "severity": "critical",
                "title": "Database Connection Pool Exhausted",
                "description": "Connection pool has reached maximum capacity on prod-db-01",
                "source": "prod-db-01",
                "timestamp": "2025-01-15T10:30:00Z",
                "status": "open",
                "correlatedAlerts": ["alert-002"],
                "metrics": {"connections": 100, "max_connections": 100}
            },
            {
                "id": "alert-002", 
                "severity": "high",
                "title": "High Memory Usage",
                "description": "Memory usage at 92% on prod-db-01",
                "source": "prod-db-01",
                "timestamp": "2025-01-15T10:25:00Z",
                "status": "open",
                "correlatedAlerts": ["alert-001"],
                "metrics": {"memory_usage": 92, "threshold": 85}
            },
            {
                "id": "alert-003",
                "severity": "medium", 
                "title": "Disk Space Warning",
                "description": "Disk usage at 78% on web-server-02",
                "source": "web-server-02",
                "timestamp": "2025-01-15T09:45:00Z",
                "status": "acknowledged",
                "correlatedAlerts": [],
                "metrics": {"disk_usage": 78, "threshold": 75}
            },
            {
                "id": "alert-004",
                "severity": "low",
                "title": "Certificate Expiring Soon",
                "description": "SSL certificate expires in 30 days for api.company.com",
                "source": "certificate-monitor",
                "timestamp": "2025-01-15T08:00:00Z", 
                "status": "open",
                "correlatedAlerts": [],
                "metrics": {"days_until_expiry": 30}
            }
        ]
        
        logger.info("Alert Agent initialized")
    
    async def analyze_alert(self, alert_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze alert and provide severity classification, root cause, and recommendations
        """
        try:
            prompt = f"""
            You are an expert IT operations analyst. Analyze this alert and provide:
            1. Severity classification (critical/high/medium/low)
            2. Root cause analysis
            3. Recommended immediate actions
            4. Impact assessment
            5. Escalation recommendations

            Alert Data:
            {json.dumps(alert_data, indent=2)}

            Respond in JSON format:
            {{
                "severity": "critical|high|medium|low",
                "root_cause": "likely cause of the issue",
                "immediate_actions": ["action1", "action2"],
                "impact_assessment": "description of business impact",
                "escalation_needed": true/false,
                "estimated_resolution_time": "time estimate",
                "related_systems": ["system1", "system2"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            analysis = json.loads(response)
            
            # Add correlation analysis
            correlated_alerts = self._find_correlated_alerts(alert_data)
            analysis["correlated_alerts"] = correlated_alerts
            
            return analysis
            
        except Exception as e:
            logger.error(f"Alert analysis error: {str(e)}")
            return {
                "error": str(e),
                "severity": "unknown",
                "immediate_actions": ["Manual investigation required"]
            }
    
    async def get_alerts_by_severity(self, severity: str) -> Dict[str, Any]:
        """Get alerts filtered by severity level"""
        try:
            filtered_alerts = [
                alert for alert in self.sample_alerts 
                if alert["severity"] == severity.lower()
            ]
            
            return {
                "alerts": filtered_alerts,
                "total": len(filtered_alerts),
                "severity": severity,
                "summary": f"Found {len(filtered_alerts)} {severity} alerts"
            }
            
        except Exception as e:
            logger.error(f"Error filtering alerts by severity: {str(e)}")
            return {"error": str(e), "alerts": []}
    
    async def get_all_alerts(self) -> Dict[str, Any]:
        """Get all alerts with summary statistics"""
        try:
            # Calculate statistics
            stats = {
                "total": len(self.sample_alerts),
                "by_severity": {},
                "by_status": {},
                "open_count": 0
            }
            
            for alert in self.sample_alerts:
                # Count by severity
                severity = alert["severity"]
                stats["by_severity"][severity] = stats["by_severity"].get(severity, 0) + 1
                
                # Count by status
                status = alert["status"]
                stats["by_status"][status] = stats["by_status"].get(status, 0) + 1
                
                if status == "open":
                    stats["open_count"] += 1
            
            return {
                "alerts": self.sample_alerts,
                "statistics": stats,
                "summary": f"Total: {stats['total']} alerts, {stats['open_count']} open"
            }
            
        except Exception as e:
            logger.error(f"Error getting all alerts: {str(e)}")
            return {"error": str(e), "alerts": []}
    
    async def correlate_alerts(self, alert_list: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Find correlations between alerts using AI analysis"""
        try:
            prompt = f"""
            Analyze these IT alerts and identify correlations, patterns, and potential root causes.
            Look for:
            1. Alerts from the same system/source
            2. Time-based correlations (alerts occurring close together)
            3. Cascading failures (one issue causing others)
            4. Similar error patterns

            Alerts to analyze:
            {json.dumps(alert_list, indent=2)}

            Respond in JSON format:
            {{
                "correlation_groups": [
                    {{
                        "alerts": ["alert-id-1", "alert-id-2"],
                        "correlation_type": "same_system|time_based|cascading|pattern",
                        "confidence": 0.95,
                        "explanation": "why these alerts are related",
                        "suggested_action": "recommended action for this group"
                    }}
                ],
                "root_cause_analysis": "overall analysis of the situation",
                "priority_order": ["alert-id-1", "alert-id-2", "alert-id-3"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Alert correlation error: {str(e)}")
            return {"error": str(e), "correlation_groups": []}
    
    async def suggest_remediation(self, alert_id: str) -> Dict[str, Any]:
        """Suggest remediation steps for a specific alert"""
        try:
            # Find the alert
            alert = next((a for a in self.sample_alerts if a["id"] == alert_id), None)
            if not alert:
                return {"error": "Alert not found"}
            
            prompt = f"""
            You are an expert IT operations engineer. Provide detailed remediation steps for this alert.

            Alert Details:
            {json.dumps(alert, indent=2)}

            Provide:
            1. Immediate steps to resolve the issue
            2. Preventive measures for the future
            3. Monitoring recommendations
            4. Risk assessment of each action

            Respond in JSON format:
            {{
                "immediate_steps": [
                    {{
                        "step": "description of action",
                        "command": "specific command if applicable",
                        "risk_level": "low|medium|high",
                        "estimated_time": "time to complete"
                    }}
                ],
                "preventive_measures": ["measure1", "measure2"],
                "monitoring_recommendations": ["recommendation1", "recommendation2"],
                "escalation_criteria": "when to escalate this issue"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            remediation = json.loads(response)
            remediation["alert_id"] = alert_id
            
            return remediation
            
        except Exception as e:
            logger.error(f"Remediation suggestion error: {str(e)}")
            return {"error": str(e)}
    
    async def get_alert_trends(self) -> Dict[str, Any]:
        """Analyze alert trends and patterns"""
        try:
            prompt = f"""
            Analyze these historical alerts for trends and patterns:

            Alert Data:
            {json.dumps(self.sample_alerts, indent=2)}

            Provide analysis on:
            1. Frequency trends by severity
            2. Common sources of alerts
            3. Time-based patterns
            4. Recurring issues
            5. Recommendations for improvement

            Respond in JSON format:
            {{
                "trends": {{
                    "most_common_severity": "severity level",
                    "top_alert_sources": ["source1", "source2"],
                    "recurring_patterns": ["pattern1", "pattern2"]
                }},
                "recommendations": [
                    {{
                        "category": "monitoring|infrastructure|process",
                        "recommendation": "specific recommendation",
                        "priority": "high|medium|low"
                    }}
                ],
                "health_score": 85,
                "summary": "overall assessment"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Trend analysis error: {str(e)}")
            return {"error": str(e)}
    
    def _find_correlated_alerts(self, alert_data: Dict[str, Any]) -> List[str]:
        """Find alerts that might be correlated with the given alert"""
        correlated = []
        
        alert_source = alert_data.get("source", "")
        alert_time = alert_data.get("timestamp", "")
        
        for alert in self.sample_alerts:
            # Check for same source
            if alert.get("source") == alert_source and alert.get("id") != alert_data.get("id"):
                correlated.append(alert["id"])
            
            # Check for time proximity (within 30 minutes)
            # This is simplified - in production would use proper datetime parsing
            
        return correlated
    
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
