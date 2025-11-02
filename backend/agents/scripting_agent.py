"""
Scripting Agent - Generates and manages IT automation scripts
"""

import boto3
import json
import logging
import asyncio
from typing import Dict, Any, List
from datetime import datetime
import os
import re
from working_aws_analyzer import WorkingAWSAnalyzer

logger = logging.getLogger(__name__)

class ScriptingAgent:
    def __init__(self):
        """Initialize Scripting Agent with AWS Bedrock"""
        try:
            self.aws_analyzer = WorkingAWSAnalyzer(region_name=os.getenv('AWS_REGION', 'us-east-1'))
            logger.info("Scripting Agent AWS Analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize AWS Analyzer: {e}")
            self.aws_analyzer = None
        
        # Sample script library for MVP
        self.script_library = [
            {
                "id": "script-001",
                "name": "IIS Reset Script",
                "description": "Restart IIS services and application pools",
                "language": "powershell",
                "content": """# IIS Reset Script
Write-Host "Starting IIS Reset..." -ForegroundColor Green

# Stop IIS
Write-Host "Stopping IIS..." -ForegroundColor Yellow
Stop-Service -Name W3SVC -Force
Stop-Service -Name WAS -Force

# Wait for services to stop
Start-Sleep -Seconds 5

# Start IIS
Write-Host "Starting IIS..." -ForegroundColor Yellow
Start-Service -Name W3SVC
Start-Service -Name WAS

# Verify services are running
$w3svc = Get-Service -Name W3SVC
$was = Get-Service -Name WAS

if ($w3svc.Status -eq "Running" -and $was.Status -eq "Running") {
    Write-Host "IIS Reset completed successfully!" -ForegroundColor Green
} else {
    Write-Host "IIS Reset failed. Please check services manually." -ForegroundColor Red
}""",
                "createdAt": "2025-01-15T08:00:00Z",
                "lastExecuted": "2025-01-15T10:15:00Z",
                "tags": ["iis", "web", "restart", "windows"],
                "executionCount": 15
            },
            {
                "id": "script-002",
                "name": "Disk Cleanup Utility",
                "description": "Clean temporary files and free up disk space",
                "language": "powershell",
                "content": """# Disk Cleanup Script
param(
    [string]$DriveLetter = "C"
)

Write-Host "Starting disk cleanup for drive $DriveLetter..." -ForegroundColor Green

# Get initial disk space
$initialSpace = Get-WmiObject -Class Win32_LogicalDisk -Filter "DeviceID='$DriveLetter:'"
$initialFree = [math]::Round($initialSpace.FreeSpace / 1GB, 2)

Write-Host "Initial free space: $initialFree GB" -ForegroundColor Cyan

# Clean temp files
Write-Host "Cleaning temporary files..." -ForegroundColor Yellow
Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "C:\\Windows\\Temp\\*" -Recurse -Force -ErrorAction SilentlyContinue

# Clean browser cache (Chrome)
$chromePath = "$env:LOCALAPPDATA\\Google\\Chrome\\User Data\\Default\\Cache"
if (Test-Path $chromePath) {
    Remove-Item -Path "$chromePath\\*" -Recurse -Force -ErrorAction SilentlyContinue
}

# Run Windows Disk Cleanup
cleanmgr /sagerun:1

# Get final disk space
$finalSpace = Get-WmiObject -Class Win32_LogicalDisk -Filter "DeviceID='$DriveLetter:'"
$finalFree = [math]::Round($finalSpace.FreeSpace / 1GB, 2)
$spaceFreed = $finalFree - $initialFree

Write-Host "Final free space: $finalFree GB" -ForegroundColor Cyan
Write-Host "Space freed: $spaceFreed GB" -ForegroundColor Green""",
                "createdAt": "2025-01-14T14:30:00Z",
                "lastExecuted": "2025-01-15T09:30:00Z",
                "tags": ["cleanup", "disk", "maintenance", "windows"],
                "executionCount": 8
            },
            {
                "id": "script-003",
                "name": "User Account Creation",
                "description": "Create new Active Directory user account",
                "language": "powershell",
                "content": """# AD User Creation Script
param(
    [Parameter(Mandatory=$true)]
    [string]$FirstName,
    
    [Parameter(Mandatory=$true)]
    [string]$LastName,
    
    [Parameter(Mandatory=$true)]
    [string]$Department,
    
    [string]$OU = "OU=Users,DC=company,DC=com"
)

Import-Module ActiveDirectory

$Username = ($FirstName.Substring(0,1) + $LastName).ToLower()
$DisplayName = "$FirstName $LastName"
$Email = "$Username@company.com"
$TempPassword = ConvertTo-SecureString "TempPass123!" -AsPlainText -Force

try {
    # Create the user
    New-ADUser -Name $DisplayName `
               -GivenName $FirstName `
               -Surname $LastName `
               -SamAccountName $Username `
               -UserPrincipalName $Email `
               -EmailAddress $Email `
               -Department $Department `
               -Path $OU `
               -AccountPassword $TempPassword `
               -Enabled $true `
               -ChangePasswordAtLogon $true
    
    Write-Host "User account created successfully!" -ForegroundColor Green
    Write-Host "Username: $Username" -ForegroundColor Cyan
    Write-Host "Email: $Email" -ForegroundColor Cyan
    Write-Host "Temporary Password: TempPass123!" -ForegroundColor Yellow
    
} catch {
    Write-Host "Error creating user: $($_.Exception.Message)" -ForegroundColor Red
}""",
                "createdAt": "2025-01-13T11:00:00Z",
                "lastExecuted": "2025-01-15T10:15:00Z",
                "tags": ["ad", "user", "creation", "windows", "security"],
                "executionCount": 3
            }
        ]
        
        logger.info("Scripting Agent initialized")
    
    async def generate_script(self, description: str, language: str) -> Dict[str, Any]:
        """
        Generate a script based on natural language description
        """
        try:
            # Validate language
            supported_languages = ["powershell", "bash", "python"]
            if language.lower() not in supported_languages:
                return {"error": f"Unsupported language. Supported: {', '.join(supported_languages)}"}
            
            prompt = f"""
            You are an expert system administrator and script developer. Generate a production-ready script based on this description.

            Description: {description}
            Language: {language}

            Requirements:
            1. Include proper error handling
            2. Add informative comments and documentation
            3. Use best practices for the specified language
            4. Include parameter validation where appropriate
            5. Add logging/output for monitoring execution
            6. Make it safe for production use

            Language-specific guidelines:
            - PowerShell: Use approved verbs, proper parameter blocks, error handling with try/catch
            - Bash: Use proper shebang, error checking with set -e, validate inputs
            - Python: Use proper imports, exception handling, type hints where helpful

            Respond in JSON format:
            {{
                "script": "complete script content with proper formatting",
                "explanation": "what the script does and how it works",
                "parameters": [
                    {{
                        "name": "parameter_name",
                        "type": "string|int|bool",
                        "required": true,
                        "description": "what this parameter does"
                    }}
                ],
                "safety_notes": ["important safety consideration 1", "safety note 2"],
                "execution_requirements": ["requirement 1", "requirement 2"],
                "estimated_runtime": "time estimate",
                "risk_level": "low|medium|high"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            result = json.loads(response)
            
            # Add metadata
            result["language"] = language.lower()
            result["generated_at"] = datetime.now().isoformat()
            result["description"] = description
            
            return result
            
        except Exception as e:
            logger.error(f"Script generation error: {str(e)}")
            return {"error": str(e)}
    
    async def validate_script(self, script_content: str, language: str) -> Dict[str, Any]:
        """
        Validate script for safety and best practices
        """
        try:
            prompt = f"""
            You are a security-focused code reviewer. Analyze this {language} script for:
            1. Security vulnerabilities and risks
            2. Best practice violations
            3. Potential system impacts
            4. Syntax and logic errors
            5. Performance considerations

            Script Content:
            ```{language}
            {script_content}
            ```

            Provide detailed analysis in JSON format:
            {{
                "is_valid": true,
                "syntax_errors": ["error description if any"],
                "security_issues": [
                    {{
                        "severity": "low|medium|high|critical",
                        "issue": "description of security concern",
                        "line": 15,
                        "recommendation": "how to fix this issue"
                    }}
                ],
                "best_practice_violations": [
                    {{
                        "category": "error_handling|documentation|performance|style",
                        "issue": "what could be improved",
                        "suggestion": "recommended improvement"
                    }}
                ],
                "risk_assessment": {{
                    "overall_risk": "low|medium|high|critical",
                    "destructive_potential": "assessment of potential damage",
                    "requires_privileges": "admin|user|none",
                    "network_access": true
                }},
                "warnings": ["warning 1", "warning 2"],
                "safe_to_execute": true,
                "recommendations": ["improvement 1", "improvement 2"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            validation = json.loads(response)
            
            # Add static analysis for common dangerous patterns
            dangerous_patterns = self._check_dangerous_patterns(script_content, language)
            if dangerous_patterns:
                validation["dangerous_patterns"] = dangerous_patterns
                validation["safe_to_execute"] = False
            
            return validation
            
        except Exception as e:
            logger.error(f"Script validation error: {str(e)}")
            return {"error": str(e), "is_valid": False}
    
    async def execute_script(self, script_id: str, target_devices: List[str], dry_run: bool = True) -> Dict[str, Any]:
        """
        Simulate script execution (in production, would use actual execution framework)
        """
        try:
            # Find the script
            script = next((s for s in self.script_library if s["id"] == script_id), None)
            if not script:
                return {"error": "Script not found"}
            
            if not target_devices:
                return {"error": "No target devices specified"}
            
            prompt = f"""
            Simulate execution of this script on the specified devices.
            
            Script: {script["name"]}
            Language: {script["language"]}
            Target Devices: {target_devices}
            Dry Run: {dry_run}
            
            Script Content:
            {script["content"][:500]}...
            
            Provide realistic execution simulation including:
            1. Pre-execution validation
            2. Expected results per device
            3. Potential issues or failures
            4. Execution timeline
            5. Resource impact
            
            Respond in JSON format:
            {{
                "job_id": "exec-{script_id}-{datetime.now().strftime('%Y%m%d%H%M%S')}",
                "status": "queued|running|completed|failed",
                "dry_run": {str(dry_run).lower()},
                "target_devices": {target_devices},
                "execution_plan": [
                    {{
                        "device": "device-001",
                        "estimated_start": "2025-01-15T10:35:00Z",
                        "estimated_duration": "30 seconds",
                        "expected_result": "success|warning|failure",
                        "potential_issues": ["issue if any"]
                    }}
                ],
                "overall_risk": "low|medium|high",
                "rollback_plan": "how to undo changes if needed",
                "monitoring_points": ["what to monitor during execution"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            execution_plan = json.loads(response)
            
            # Update script execution count if not dry run
            if not dry_run:
                for script in self.script_library:
                    if script["id"] == script_id:
                        script["executionCount"] += 1
                        script["lastExecuted"] = datetime.now().isoformat()
                        break
            
            return execution_plan
            
        except Exception as e:
            logger.error(f"Script execution error: {str(e)}")
            return {"error": str(e)}
    
    async def save_to_library(self, script_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Save a generated script to the library
        """
        try:
            # Generate unique ID
            script_id = f"script-{len(self.script_library) + 1:03d}"
            
            # Create library entry
            library_entry = {
                "id": script_id,
                "name": script_data.get("name", "Untitled Script"),
                "description": script_data.get("description", ""),
                "language": script_data.get("language", "powershell"),
                "content": script_data.get("script", ""),
                "createdAt": datetime.now().isoformat(),
                "lastExecuted": None,
                "tags": script_data.get("tags", []),
                "executionCount": 0,
                "metadata": {
                    "risk_level": script_data.get("risk_level", "medium"),
                    "estimated_runtime": script_data.get("estimated_runtime", "unknown"),
                    "parameters": script_data.get("parameters", [])
                }
            }
            
            # Add to library
            self.script_library.append(library_entry)
            
            return {
                "success": True,
                "script_id": script_id,
                "message": f"Script saved to library as {script_id}"
            }
            
        except Exception as e:
            logger.error(f"Save to library error: {str(e)}")
            return {"error": str(e), "success": False}
    
    async def get_script_library(self) -> Dict[str, Any]:
        """Get all scripts in the library with statistics"""
        try:
            # Calculate statistics
            stats = {
                "total_scripts": len(self.script_library),
                "by_language": {},
                "total_executions": 0,
                "most_used": None
            }
            
            most_executions = 0
            for script in self.script_library:
                # Count by language
                language = script["language"]
                stats["by_language"][language] = stats["by_language"].get(language, 0) + 1
                
                # Count total executions
                executions = script.get("executionCount", 0)
                stats["total_executions"] += executions
                
                # Find most used script
                if executions > most_executions:
                    most_executions = executions
                    stats["most_used"] = script["name"]
            
            return {
                "scripts": self.script_library,
                "statistics": stats,
                "summary": f"Library contains {stats['total_scripts']} scripts with {stats['total_executions']} total executions"
            }
            
        except Exception as e:
            logger.error(f"Error getting script library: {str(e)}")
            return {"error": str(e), "scripts": []}
    
    def _check_dangerous_patterns(self, script_content: str, language: str) -> List[Dict[str, Any]]:
        """Check for dangerous patterns in script content"""
        dangerous_patterns = []
        
        if language.lower() == "powershell":
            patterns = [
                (r"Remove-Item.*-Recurse.*-Force", "Recursive forced deletion"),
                (r"Format-Volume|Format-Disk", "Disk formatting command"),
                (r"Stop-Computer|Restart-Computer", "System shutdown/restart"),
                (r"Invoke-Expression.*\$", "Dynamic code execution"),
                (r"net user.*\/add", "User account creation"),
                (r"reg delete", "Registry deletion")
            ]
        elif language.lower() == "bash":
            patterns = [
                (r"rm\s+-rf\s+/", "Recursive forced deletion from root"),
                (r"dd\s+if=.*of=/dev/", "Direct disk writing"),
                (r"mkfs\.", "Filesystem creation"),
                (r"shutdown|reboot", "System shutdown/restart"),
                (r"eval.*\$", "Dynamic code execution"),
                (r"userdel|useradd", "User management")
            ]
        elif language.lower() == "python":
            patterns = [
                (r"os\.system\(", "System command execution"),
                (r"subprocess\..*shell=True", "Shell command execution"),
                (r"shutil\.rmtree", "Recursive directory deletion"),
                (r"exec\(|eval\(", "Dynamic code execution"),
                (r"__import__\(", "Dynamic imports")
            ]
        else:
            patterns = []
        
        for pattern, description in patterns:
            if re.search(pattern, script_content, re.IGNORECASE):
                dangerous_patterns.append({
                    "pattern": pattern,
                    "description": description,
                    "severity": "high"
                })
        
        return dangerous_patterns
    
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
