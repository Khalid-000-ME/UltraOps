#!/usr/bin/env python3
"""
Test script for MSP AI Co-Pilot backend
"""

import asyncio
import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from working_aws_analyzer import WorkingAWSAnalyzer
from agents.orchestrator import OrchestratorAgent

async def test_aws_analyzer():
    """Test the AWS analyzer directly"""
    print("🧪 Testing AWS Analyzer...")
    
    try:
        analyzer = WorkingAWSAnalyzer()
        
        # Test text analysis
        result = analyzer.analyze_text("Hello, can you help me with IT operations?")
        
        if result['success']:
            print(f"✅ AWS Analyzer working! Response: {result['response'][:100]}...")
            return True
        else:
            print(f"❌ AWS Analyzer failed: {result.get('error')}")
            return False
            
    except Exception as e:
        print(f"❌ AWS Analyzer error: {str(e)}")
        return False

async def test_orchestrator():
    """Test the orchestrator agent"""
    print("\n🎭 Testing Orchestrator Agent...")
    
    try:
        orchestrator = OrchestratorAgent()
        
        # Test orchestration
        result = await orchestrator.orchestrate("Show me critical alerts", "test-session")
        
        if result.get('success', False):
            print(f"✅ Orchestrator working! Response: {result['response'][:100]}...")
            return True
        else:
            print(f"❌ Orchestrator failed: {result.get('error')}")
            return False
            
    except Exception as e:
        print(f"❌ Orchestrator error: {str(e)}")
        return False

async def main():
    """Run all tests"""
    print("🚀 MSP AI Co-Pilot Backend Test Suite")
    print("=" * 50)
    
    # Test AWS credentials
    print("🔑 Checking AWS configuration...")
    aws_region = os.getenv('AWS_REGION', 'us-east-1')
    model_id = os.getenv('BEDROCK_MODEL_ID', 'amazon.nova-pro-v1:0')
    
    print(f"AWS Region: {aws_region}")
    print(f"Model ID: {model_id}")
    print("AWS Credentials: Using ~/.aws/credentials file (default credential chain)")
    
    # Check if ~/.aws/credentials exists
    import pathlib
    aws_creds_path = pathlib.Path.home() / '.aws' / 'credentials'
    if aws_creds_path.exists():
        print(f"✅ AWS credentials file found: {aws_creds_path}")
    else:
        print(f"⚠️  AWS credentials file not found: {aws_creds_path}")
        print("   Please run 'aws configure' or manually create ~/.aws/credentials")
        print("   Example ~/.aws/credentials content:")
        print("   [default]")
        print("   aws_access_key_id = your_access_key")
        print("   aws_secret_access_key = your_secret_key")
        print("\n   Continuing with test anyway (credentials might be set elsewhere)...")
    
    # Run tests
    tests_passed = 0
    total_tests = 2
    
    if await test_aws_analyzer():
        tests_passed += 1
    
    if await test_orchestrator():
        tests_passed += 1
    
    # Results
    print("\n" + "=" * 50)
    print(f"🎯 Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("🎉 All tests passed! Backend is ready to use.")
        print("\n💡 Next steps:")
        print("   1. Start the backend: uvicorn main:app --reload --port 8000")
        print("   2. Start the frontend: npm run dev")
        print("   3. Open http://localhost:3000/chat")
    else:
        print("❌ Some tests failed. Check the error messages above.")

if __name__ == "__main__":
    asyncio.run(main())
