# UltraOps

**A unified AI co-pilot for IT Teams to classify critical alerts, identify them and classify them automatically.**

An intelligent AI agent orchestration system designed to automate IT operations for Managed Service Providers (MSPs) and IT teams. UltraOps uses a multi-agent architecture powered by AWS Bedrock to handle alerts, tickets, patching, scripting, asset management, and client operations through a conversational interface.

## 🚀 Features

- **Multi-Agent Architecture**: Specialized AI agents for different IT operations
- **Conversational Interface**: Natural language chat interface for IT operations
- **Dynamic Component Generation**: AI-generated UI components based on user requests
- **Real-time Monitoring**: Device health monitoring and performance analysis
- **Script Generation**: AI-powered PowerShell, Bash, and Python script creation
- **Knowledge Management**: Intelligent search and documentation system
- **Alert Management**: Intelligent alert classification and correlation
- **Ticket Automation**: Automated ticket categorization and solution suggestions

## 🏗️ Architecture

### Backend (FastAPI + AWS Bedrock)
- **Orchestrator Agent**: Central coordinator for all specialized agents
- **Alert Agent**: Handles IT alerts, monitoring, and classification
- **Ticket Agent**: Manages service ticket lifecycle and automation
- **RMM Agent**: Remote monitoring & management, device health checks
- **Scripting Agent**: Generates and manages IT automation scripts
- **Knowledge Agent**: Manages knowledge search and documentation

### Frontend (Next.js + TypeScript)
- **Chat Interface**: Primary conversational UI
- **Component Generation**: Dynamic React component creation
- **LocalStorage Management**: Client-side data persistence
- **Responsive Design**: Modern UI with Tailwind CSS

## 🔄 System Flow

<div align="center">
  <img src="flow/flow.png" alt="UltraOps System Flow Diagram" width="600">
</div>

*The diagram above illustrates the complete workflow from user interaction through AI agent orchestration to final response generation.*

## 📋 Prerequisites

- **Node.js 18+**
- **Python 3.11+**
- **AWS Account** with Bedrock access
- **Gemini API Key** (for component generation)

## 🛠️ Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd super-chat
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your AWS credentials:
# AWS_ACCESS_KEY_ID=your_access_key
# AWS_SECRET_ACCESS_KEY=your_secret_key
# AWS_REGION=us-east-1
# BEDROCK_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0
```

### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local
# Edit .env.local with:
# NEXT_PUBLIC_API_URL=http://localhost:8000
# GEMINI_API_KEY=your_gemini_api_key_here
```

## 🚀 Running the Application

### Start Backend Server
```bash
cd backend
uvicorn main:app --reload --port 8000
```

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Chat Interface**: http://localhost:3000/chat
- **API Documentation**: http://localhost:8000/docs

## 🧪 Testing the System

### 1. Basic Health Check
```bash
curl http://localhost:8000/health
```

### 2. Test Chat Interface
Navigate to http://localhost:3000/chat and try these sample queries:

- **Alert Management**: "Show me all critical alerts"
- **Device Monitoring**: "What's the health of server PROD-DB-01?"
- **Script Generation**: "Create a PowerShell script to restart IIS"
- **Knowledge Search**: "How do I troubleshoot email issues?"
- **Ticket Support**: "Categorize this ticket: Email not working for client ABC"

### 3. Test Individual Agents
```bash
# Test Alert Agent
curl -X POST http://localhost:8000/agents/alert/analyze \
  -H "Content-Type: application/json" \
  -d '{"message": "High CPU usage", "source": "server-01"}'

# Test Scripting Agent
curl -X POST http://localhost:8000/agents/scripting/generate \
  -H "Content-Type: application/json" \
  -d '{"description": "restart IIS", "language": "powershell"}'

# Test Knowledge Agent
curl -X POST http://localhost:8000/agents/knowledge/search \
  -H "Content-Type: application/json" \
  -d '{"query": "email troubleshooting", "top_k": 3}'
```

### 4. Test Session Management
```bash
# Create session
curl -X POST http://localhost:8000/session/create

# Use session in orchestration
curl -X POST http://localhost:8000/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"message": "Show critical alerts", "session_id": "your-session-id"}'
```

## 📁 Project Structure

```
super-chat/
├── backend/                 # FastAPI backend
│   ├── agents/             # AI agent implementations
│   │   ├── orchestrator.py # Main orchestrator
│   │   ├── alert_agent.py  # Alert management
│   │   ├── ticket_agent.py # Ticket handling
│   │   ├── rmm_agent.py    # Device monitoring
│   │   ├── scripting_agent.py # Script generation
│   │   └── knowledge_agent.py # Knowledge base
│   ├── tools/              # Utility functions
│   ├── models/             # Data models
│   ├── main.py             # FastAPI app
│   └── requirements.txt    # Python dependencies
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   │   ├── chat/      # Chat interface
│   │   │   └── api/       # API routes
│   │   └── lib/           # Utilities and types
│   ├── tailwind.config.js # Tailwind configuration
│   └── package.json       # Node dependencies
└── prd.md                 # Product Requirements Document
```

## 🔧 Configuration

### AWS Bedrock Setup
1. Enable AWS Bedrock in your AWS account
2. Request access to Claude 3 Sonnet model
3. Configure AWS credentials with Bedrock permissions

### Environment Variables

**Backend (.env):**
```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
BEDROCK_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0
SECRET_KEY=your-secret-key-change-in-production
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
GEMINI_API_KEY=your_gemini_api_key_here
```

## 🐛 Troubleshooting

### Common Issues

1. **Backend won't start**: Check AWS credentials and Bedrock access
2. **Frontend can't connect**: Verify NEXT_PUBLIC_API_URL is correct
3. **Component generation fails**: Check GEMINI_API_KEY configuration
4. **Import errors**: Ensure all dependencies are installed

### Fallback Mode
If the backend is unavailable, the frontend will:
- Show sample data for demonstration
- Display helpful error messages
- Continue to function with mock responses

## 🚀 Deployment

### Backend (AWS Lambda + API Gateway)
```bash
# Install SAM CLI
pip install aws-sam-cli

# Deploy backend
cd backend
sam build
sam deploy --guided
```

### Frontend (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend
vercel --prod
```

## 📊 Sample Data

The system includes sample data for:
- **4 Sample Alerts** (Critical, High, Medium, Low severity)
- **4 Sample Tickets** (Various categories and priorities)
- **4 Sample Devices** (Servers, workstations, network equipment)
- **3 Sample Scripts** (PowerShell automation scripts)
- **5 Knowledge Articles** (IT best practices and procedures)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation at http://localhost:8000/docs
3. Check the browser console for frontend errors
4. Review backend logs for API issues

---

**Built with ❤️ for MSP teams to streamline IT operations with AI assistance through UltraOps.**
