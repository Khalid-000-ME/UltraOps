"""
RMM (Remote Monitoring & Management) Agent - Handles device monitoring and health
"""

import boto3
import json
import logging
import asyncio
from typing import Dict, Any, List
from datetime import datetime, timedelta
import os
import random
from working_aws_analyzer import WorkingAWSAnalyzer

logger = logging.getLogger(__name__)

class RMMAgent:
    def __init__(self):
        """Initialize RMM Agent with AWS Bedrock"""
        try:
            self.aws_analyzer = WorkingAWSAnalyzer(region_name=os.getenv('AWS_REGION', 'us-east-1'))
            logger.info("RMM Agent AWS Analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize AWS Analyzer: {e}")
            self.aws_analyzer = None
        
        # Sample device data for MVP
        self.sample_devices = [
            {
                "id": "device-001",
                "name": "PROD-DB-01",
                "type": "server",
                "ipAddress": "192.168.1.10",
                "clientId": "client-abc-corp",
                "status": "online",
                "lastSeen": "2025-01-15T10:30:00Z",
                "metrics": {
                    "cpu": 78,
                    "memory": 92,
                    "disk": 45,
                    "network_in": 1024,
                    "network_out": 512,
                    "uptime": "15 days, 4 hours"
                },
                "services": ["SQL Server", "IIS", "Windows Update"],
                "alerts": ["High memory usage", "CPU threshold exceeded"]
            },
            {
                "id": "device-002", 
                "name": "WEB-SERVER-02",
                "type": "server",
                "ipAddress": "192.168.1.20",
                "clientId": "client-xyz-office",
                "status": "warning",
                "lastSeen": "2025-01-15T10:29:00Z",
                "metrics": {
                    "cpu": 45,
                    "memory": 67,
                    "disk": 78,
                    "network_in": 2048,
                    "network_out": 1024,
                    "uptime": "8 days, 12 hours"
                },
                "services": ["Apache", "MySQL", "PHP"],
                "alerts": ["Disk space warning"]
            },
            {
                "id": "device-003",
                "name": "WS-ACCOUNTING-01",
                "type": "workstation",
                "ipAddress": "192.168.1.100",
                "clientId": "client-abc-corp", 
                "status": "online",
                "lastSeen": "2025-01-15T10:28:00Z",
                "metrics": {
                    "cpu": 25,
                    "memory": 55,
                    "disk": 60,
                    "network_in": 128,
                    "network_out": 64,
                    "uptime": "3 days, 2 hours"
                },
                "services": ["Windows Defender", "Office 365"],
                "alerts": []
            },
            {
                "id": "device-004",
                "name": "FIREWALL-01",
                "type": "network",
                "ipAddress": "192.168.1.1",
                "clientId": "client-def-inc",
                "status": "offline",
                "lastSeen": "2025-01-15T09:45:00Z",
                "metrics": {
                    "cpu": 0,
                    "memory": 0,
                    "disk": 0,
                    "network_in": 0,
                    "network_out": 0,
                    "uptime": "N/A"
                },
                "services": [],
                "alerts": ["Device offline", "Connection timeout"]
            }
        ]
        
        logger.info("RMM Agent initialized")
    
    async def monitor_device(self, device_id: str) -> Dict[str, Any]:
        """
        Monitor specific device and provide health analysis
        """
        try:
            # Find the device
            device = next((d for d in self.sample_devices if d["id"] == device_id), None)
            if not device:
                return {"error": "Device not found"}
            
            prompt = f"""
            You are an expert system administrator analyzing device health metrics. 
            Provide comprehensive health analysis for this device.

            Device Data:
            {json.dumps(device, indent=2)}

            Analyze:
            1. Overall health status and score (0-100)
            2. Performance bottlenecks and concerns
            3. Anomaly detection in metrics
            4. Predictive maintenance recommendations
            5. Immediate action items
            6. Resource optimization suggestions

            Respond in JSON format:
            {{
                "health_score": 85,
                "status": "healthy|warning|critical|offline",
                "performance_analysis": {{
                    "cpu_status": "normal|high|critical",
                    "memory_status": "normal|high|critical", 
                    "disk_status": "normal|high|critical",
                    "network_status": "normal|high|critical"
                }},
                "anomalies": [
                    {{
                        "metric": "memory",
                        "current_value": 92,
                        "threshold": 85,
                        "severity": "high",
                        "trend": "increasing"
                    }}
                ],
                "recommendations": [
                    {{
                        "category": "performance|maintenance|security",
                        "action": "specific recommendation",
                        "priority": "high|medium|low",
                        "estimated_impact": "description of expected improvement"
                    }}
                ],
                "predicted_issues": [
                    {{
                        "issue": "potential problem",
                        "probability": 0.75,
                        "timeframe": "within 24 hours",
                        "prevention": "preventive action"
                    }}
                ],
                "summary": "overall device assessment"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            analysis = json.loads(response)
            analysis["device_id"] = device_id
            analysis["timestamp"] = datetime.now().isoformat()
            
            return analysis
            
        except Exception as e:
            logger.error(f"Device monitoring error: {str(e)}")
            return {"error": str(e)}
    
    async def detect_anomalies(self, device_id: str) -> Dict[str, Any]:
        """
        Detect anomalies in device performance using AI analysis
        """
        try:
            # Find the device
            device = next((d for d in self.sample_devices if d["id"] == device_id), None)
            if not device:
                return {"error": "Device not found"}
            
            # Generate historical data simulation for anomaly detection
            historical_data = self._generate_historical_metrics(device)
            
            prompt = f"""
            Analyze these device metrics for anomalies and unusual patterns.

            Current Metrics:
            {json.dumps(device["metrics"], indent=2)}

            Historical Data (last 24 hours):
            {json.dumps(historical_data, indent=2)}

            Detect:
            1. Statistical anomalies (values outside normal range)
            2. Trend anomalies (unusual increases/decreases)
            3. Pattern anomalies (irregular behavior patterns)
            4. Correlation anomalies (metrics not correlating as expected)

            Respond in JSON format:
            {{
                "anomalies_detected": [
                    {{
                        "metric": "cpu|memory|disk|network",
                        "type": "statistical|trend|pattern|correlation",
                        "severity": "low|medium|high|critical",
                        "description": "what makes this anomalous",
                        "current_value": 92,
                        "expected_range": "70-85",
                        "deviation_score": 2.5,
                        "first_detected": "2025-01-15T09:30:00Z"
                    }}
                ],
                "baseline_metrics": {{
                    "cpu_avg": 45,
                    "memory_avg": 65,
                    "disk_avg": 50,
                    "network_avg": 1024
                }},
                "anomaly_score": 7.5,
                "confidence": 0.89,
                "recommendations": ["immediate action 1", "monitoring adjustment 2"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Anomaly detection error: {str(e)}")
            return {"error": str(e)}
    
    async def execute_remote_command(self, device_id: str, command: str) -> Dict[str, Any]:
        """
        Simulate remote command execution (in production, would use actual RMM tools)
        """
        try:
            # Find the device
            device = next((d for d in self.sample_devices if d["id"] == device_id), None)
            if not device:
                return {"error": "Device not found"}
            
            if device["status"] == "offline":
                return {"error": "Device is offline, cannot execute command"}
            
            prompt = f"""
            You are simulating remote command execution on a {device["type"]} device.
            
            Device: {device["name"]} ({device["type"]})
            Command: {command}
            
            Provide realistic simulation of command execution including:
            1. Command validation and safety check
            2. Expected output based on device type and current metrics
            3. Potential risks or side effects
            4. Execution time estimate
            
            Common commands:
            - "restart" -> restart the device/service
            - "get-services" -> list running services
            - "get-processes" -> list running processes  
            - "get-eventlog" -> recent event log entries
            - "get-disk-usage" -> disk space information
            - "get-memory" -> memory usage details
            
            Respond in JSON format:
            {{
                "command": "executed command",
                "exit_code": 0,
                "output": "realistic command output",
                "execution_time": "2.3 seconds",
                "warnings": ["warning if any"],
                "success": true,
                "side_effects": ["any system changes made"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            result = json.loads(response)
            result["device_id"] = device_id
            result["timestamp"] = datetime.now().isoformat()
            
            return result
            
        except Exception as e:
            logger.error(f"Remote command execution error: {str(e)}")
            return {"error": str(e)}
    
    async def get_performance_metrics(self, device_id: str) -> Dict[str, Any]:
        """
        Get detailed performance metrics for a device
        """
        try:
            # Find the device
            device = next((d for d in self.sample_devices if d["id"] == device_id), None)
            if not device:
                return {"error": "Device not found"}
            
            # Generate extended metrics
            extended_metrics = {
                **device["metrics"],
                "processes": [
                    {"name": "sqlservr.exe", "cpu": 45, "memory": 2048},
                    {"name": "w3wp.exe", "cpu": 15, "memory": 512},
                    {"name": "System", "cpu": 8, "memory": 256}
                ],
                "disk_details": [
                    {"drive": "C:", "total": "500GB", "used": "225GB", "free": "275GB"},
                    {"drive": "D:", "total": "1TB", "used": "450GB", "free": "550GB"}
                ],
                "network_interfaces": [
                    {"name": "Ethernet", "speed": "1Gbps", "status": "Connected"},
                    {"name": "Wi-Fi", "speed": "300Mbps", "status": "Disabled"}
                ]
            }
            
            return {
                "device_id": device_id,
                "device_name": device["name"],
                "metrics": extended_metrics,
                "timestamp": datetime.now().isoformat(),
                "collection_interval": "5 minutes"
            }
            
        except Exception as e:
            logger.error(f"Performance metrics error: {str(e)}")
            return {"error": str(e)}
    
    async def get_all_devices(self) -> Dict[str, Any]:
        """Get all devices with summary statistics"""
        try:
            # Calculate statistics
            stats = {
                "total_devices": len(self.sample_devices),
                "by_status": {},
                "by_type": {},
                "alerts_count": 0,
                "avg_uptime": "10.5 days"
            }
            
            for device in self.sample_devices:
                # Count by status
                status = device["status"]
                stats["by_status"][status] = stats["by_status"].get(status, 0) + 1
                
                # Count by type
                device_type = device["type"]
                stats["by_type"][device_type] = stats["by_type"].get(device_type, 0) + 1
                
                # Count alerts
                stats["alerts_count"] += len(device.get("alerts", []))
            
            return {
                "devices": self.sample_devices,
                "statistics": stats,
                "summary": f"Total: {stats['total_devices']} devices, {stats['alerts_count']} active alerts"
            }
            
        except Exception as e:
            logger.error(f"Error getting all devices: {str(e)}")
            return {"error": str(e), "devices": []}
    
    def _generate_historical_metrics(self, device: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate simulated historical metrics for anomaly detection"""
        historical = []
        current_metrics = device["metrics"]
        
        # Generate 24 hours of data points (every hour)
        for i in range(24):
            timestamp = (datetime.now() - timedelta(hours=i)).isoformat()
            
            # Add some realistic variation to metrics
            historical.append({
                "timestamp": timestamp,
                "cpu": max(0, min(100, current_metrics["cpu"] + random.randint(-10, 10))),
                "memory": max(0, min(100, current_metrics["memory"] + random.randint(-5, 5))),
                "disk": max(0, min(100, current_metrics["disk"] + random.randint(-2, 2))),
                "network_in": max(0, current_metrics.get("network_in", 0) + random.randint(-200, 200)),
                "network_out": max(0, current_metrics.get("network_out", 0) + random.randint(-100, 100))
            })
        
        return historical
    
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
