"""
AI-Powered IT Operations Co-Pilot - Main FastAPI Application
"""

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
import os
from dotenv import load_dotenv
import logging
from datetime import datetime

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Import agents (will be created)
from agents.orchestrator import OrchestratorAgent

app = FastAPI(
    title="MSP AI Co-Pilot",
    description="AI-powered IT operations assistant for MSP teams",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize orchestrator
orchestrator = OrchestratorAgent()

# Request/Response Models
class OrchestrationRequest(BaseModel):
    message: str
    session_id: str
    context: Optional[Dict[str, Any]] = {}

class OrchestrationResponse(BaseModel):
    response: str
    agent_used: str
    actions: List[Dict[str, Any]] = []
    timestamp: str

class SessionRequest(BaseModel):
    pass

class SessionResponse(BaseModel):
    session_id: str

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# Main orchestration endpoint
@app.post("/orchestrate", response_model=OrchestrationResponse)
async def orchestrate(request: OrchestrationRequest):
    """
    Main endpoint for agent orchestration
    """
    try:
        logger.info(f"Processing request: {request.message[:100]}...")
        
        result = await orchestrator.process_request(
            message=request.message,
            session_id=request.session_id,
            context=request.context
        )
        
        return OrchestrationResponse(
            response=result["response"],
            agent_used=result["agent_used"],
            actions=result.get("actions", []),
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Orchestration error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Session management
@app.post("/session/create", response_model=SessionResponse)
async def create_session():
    """Create a new session"""
    session_id = orchestrator.create_session()
    return SessionResponse(session_id=session_id)

@app.get("/session/{session_id}")
async def get_session(session_id: str):
    """Get session context and history"""
    try:
        session_data = orchestrator.get_session(session_id)
        return session_data
    except Exception as e:
        raise HTTPException(status_code=404, detail="Session not found")

@app.delete("/session/{session_id}")
async def delete_session(session_id: str):
    """Delete a session"""
    success = orchestrator.delete_session(session_id)
    return {"success": success}

# Individual agent endpoints (for direct access)
@app.post("/agents/alert/analyze")
async def analyze_alert(alert_data: Dict[str, Any]):
    """Direct access to alert agent"""
    try:
        result = await orchestrator.agents["alert"].analyze_alert(alert_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/agents/ticket/categorize")
async def categorize_ticket(ticket_content: str):
    """Direct access to ticket agent"""
    try:
        result = await orchestrator.agents["ticket"].categorize_ticket(ticket_content)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/agents/rmm/monitor")
async def monitor_device(device_id: str):
    """Direct access to RMM agent"""
    try:
        result = await orchestrator.agents["rmm"].monitor_device(device_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/agents/scripting/generate")
async def generate_script(description: str, language: str):
    """Direct access to scripting agent"""
    try:
        result = await orchestrator.agents["scripting"].generate_script(description, language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/agents/knowledge/search")
async def search_knowledge(query: str, top_k: int = 5):
    """Direct access to knowledge agent"""
    try:
        result = await orchestrator.agents["knowledge"].search(query, top_k)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
