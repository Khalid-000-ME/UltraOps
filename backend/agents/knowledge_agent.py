"""
Knowledge Base Agent - Manages knowledge search and documentation
"""

import boto3
import json
import logging
import asyncio
from typing import Dict, Any, List
from datetime import datetime
import os
from working_aws_analyzer import WorkingAWSAnalyzer

logger = logging.getLogger(__name__)

class KnowledgeAgent:
    def __init__(self):
        """Initialize Knowledge Agent with AWS Bedrock"""
        try:
            self.aws_analyzer = WorkingAWSAnalyzer(region_name=os.getenv('AWS_REGION', 'us-east-1'))
            logger.info("Knowledge Agent AWS Analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize AWS Analyzer: {e}")
            self.aws_analyzer = None
        
        # Sample knowledge base for MVP (in production, would use vector database)
        self.knowledge_base = [
            {
                "id": "kb-001",
                "title": "Email Server Troubleshooting Guide",
                "content": """
                Common email server issues and solutions:
                
                1. Cannot send emails:
                   - Check SMTP settings and authentication
                   - Verify firewall rules for port 25/587
                   - Check DNS MX records
                   - Review mail server logs
                
                2. Cannot receive emails:
                   - Verify POP3/IMAP settings
                   - Check mailbox storage limits
                   - Review spam filter settings
                   - Test with telnet to port 110/143
                
                3. Slow email performance:
                   - Check server resources (CPU, memory)
                   - Review database maintenance
                   - Optimize mailbox sizes
                   - Check network connectivity
                """,
                "category": "email",
                "tags": ["email", "troubleshooting", "smtp", "imap", "pop3"],
                "created_at": "2025-01-10T10:00:00Z",
                "view_count": 45,
                "helpful_count": 38
            },
            {
                "id": "kb-002", 
                "title": "Network Performance Optimization",
                "content": """
                Steps to diagnose and improve network performance:
                
                1. Bandwidth Testing:
                   - Use iperf3 for throughput testing
                   - Test during peak and off-peak hours
                   - Compare results with baseline metrics
                
                2. Latency Analysis:
                   - Use ping and traceroute for path analysis
                   - Check for packet loss with extended ping
                   - Monitor jitter for VoIP applications
                
                3. Common Bottlenecks:
                   - Outdated network hardware
                   - Incorrect QoS configurations
                   - DNS resolution delays
                   - Firewall processing overhead
                
                4. Optimization Techniques:
                   - Implement traffic shaping
                   - Upgrade to Gigabit Ethernet
                   - Optimize switch configurations
                   - Use content delivery networks (CDN)
                """,
                "category": "network",
                "tags": ["network", "performance", "bandwidth", "latency", "optimization"],
                "created_at": "2025-01-08T14:30:00Z",
                "view_count": 62,
                "helpful_count": 55
            },
            {
                "id": "kb-003",
                "title": "Active Directory Best Practices",
                "content": """
                Essential Active Directory management practices:
                
                1. User Account Management:
                   - Use consistent naming conventions
                   - Implement proper group structures
                   - Regular account audits and cleanup
                   - Enable account lockout policies
                
                2. Security Hardening:
                   - Enable advanced audit policies
                   - Implement least privilege access
                   - Regular password policy reviews
                   - Monitor privileged account usage
                
                3. Backup and Recovery:
                   - Regular system state backups
                   - Test restore procedures quarterly
                   - Document recovery procedures
                   - Maintain offline domain controller
                
                4. Performance Monitoring:
                   - Monitor replication health
                   - Track authentication response times
                   - Review event logs regularly
                   - Optimize LDAP queries
                """,
                "category": "security",
                "tags": ["active directory", "security", "user management", "backup", "monitoring"],
                "created_at": "2025-01-05T09:15:00Z",
                "view_count": 78,
                "helpful_count": 71
            },
            {
                "id": "kb-004",
                "title": "Server Maintenance Checklist",
                "content": """
                Monthly server maintenance tasks:
                
                1. System Updates:
                   - Install Windows updates
                   - Update antivirus definitions
                   - Check for firmware updates
                   - Review installed software versions
                
                2. Performance Review:
                   - Check disk space usage
                   - Review memory utilization
                   - Monitor CPU performance
                   - Analyze network traffic patterns
                
                3. Security Checks:
                   - Review user access logs
                   - Check for unauthorized software
                   - Verify backup completion
                   - Test disaster recovery procedures
                
                4. Housekeeping:
                   - Clean temporary files
                   - Archive old log files
                   - Defragment drives if needed
                   - Update documentation
                """,
                "category": "maintenance",
                "tags": ["server", "maintenance", "updates", "security", "performance"],
                "created_at": "2025-01-03T16:45:00Z",
                "view_count": 89,
                "helpful_count": 82
            },
            {
                "id": "kb-005",
                "title": "Backup Strategy Implementation",
                "content": """
                Comprehensive backup strategy guidelines:
                
                1. 3-2-1 Rule Implementation:
                   - 3 copies of important data
                   - 2 different storage media types
                   - 1 offsite backup location
                
                2. Backup Types:
                   - Full backups: Weekly or monthly
                   - Incremental: Daily for changed files
                   - Differential: Alternative to incremental
                   - System state: For OS and applications
                
                3. Testing and Verification:
                   - Monthly restore tests
                   - Verify backup integrity
                   - Document restore procedures
                   - Test disaster recovery scenarios
                
                4. Retention Policies:
                   - Daily backups: Keep 30 days
                   - Weekly backups: Keep 12 weeks
                   - Monthly backups: Keep 12 months
                   - Yearly backups: Keep 7 years
                """,
                "category": "backup",
                "tags": ["backup", "disaster recovery", "data protection", "retention", "testing"],
                "created_at": "2025-01-01T12:00:00Z",
                "view_count": 156,
                "helpful_count": 142
            }
        ]
        
        logger.info("Knowledge Agent initialized")
    
    async def search(self, query: str, top_k: int = 5) -> Dict[str, Any]:
        """
        Search knowledge base using semantic similarity
        """
        try:
            prompt = f"""
            You are a knowledge base search engine for IT operations. Find the most relevant articles for this query.
            
            Search Query: "{query}"
            
            Available Knowledge Base Articles:
            {json.dumps([{
                'id': article['id'],
                'title': article['title'], 
                'category': article['category'],
                'tags': article['tags'],
                'content_preview': article['content'][:200] + '...'
            } for article in self.knowledge_base], indent=2)}
            
            Analyze the query and rank articles by relevance. Consider:
            1. Keyword matches in title and content
            2. Category relevance
            3. Tag matches
            4. Semantic similarity of concepts
            
            Return the top {top_k} most relevant articles in JSON format:
            {{
                "results": [
                    {{
                        "article_id": "kb-001",
                        "relevance_score": 0.95,
                        "match_reasons": ["keyword match", "category match", "concept similarity"],
                        "highlighted_sections": ["relevant excerpt 1", "relevant excerpt 2"]
                    }}
                ],
                "total_found": 3,
                "search_suggestions": ["alternative search term 1", "related topic 2"],
                "query_analysis": "interpretation of the search query"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            search_results = json.loads(response)
            
            # Enhance results with full article data
            enhanced_results = []
            for result in search_results.get("results", []):
                article_id = result["article_id"]
                article = next((a for a in self.knowledge_base if a["id"] == article_id), None)
                if article:
                    enhanced_result = {
                        **result,
                        "title": article["title"],
                        "category": article["category"],
                        "tags": article["tags"],
                        "content": article["content"],
                        "view_count": article["view_count"],
                        "helpful_count": article["helpful_count"]
                    }
                    enhanced_results.append(enhanced_result)
                    
                    # Increment view count
                    article["view_count"] += 1
            
            search_results["results"] = enhanced_results
            search_results["timestamp"] = datetime.now().isoformat()
            
            return search_results
            
        except Exception as e:
            logger.error(f"Knowledge search error: {str(e)}")
            return {"error": str(e), "results": []}
    
    async def add_solution(self, problem: str, solution: str, category: str = "general") -> Dict[str, Any]:
        """
        Add a new solution to the knowledge base
        """
        try:
            prompt = f"""
            Create a well-structured knowledge base article from this problem-solution pair.
            
            Problem: {problem}
            Solution: {solution}
            Category: {category}
            
            Generate a comprehensive article that includes:
            1. Clear, descriptive title
            2. Structured content with sections
            3. Step-by-step instructions
            4. Relevant tags for searchability
            5. Best practices and tips
            
            Format the response as JSON:
            {{
                "title": "descriptive title for the article",
                "content": "well-formatted article content with sections and steps",
                "category": "refined category",
                "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
                "summary": "brief summary of what this article covers"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            article_data = json.loads(response)
            
            # Create new knowledge base entry
            new_article = {
                "id": f"kb-{len(self.knowledge_base) + 1:03d}",
                "title": article_data["title"],
                "content": article_data["content"],
                "category": article_data["category"],
                "tags": article_data["tags"],
                "created_at": datetime.now().isoformat(),
                "view_count": 0,
                "helpful_count": 0,
                "created_by": "ai_agent"
            }
            
            # Add to knowledge base
            self.knowledge_base.append(new_article)
            
            return {
                "success": True,
                "article_id": new_article["id"],
                "title": new_article["title"],
                "message": f"Knowledge article created successfully with ID {new_article['id']}"
            }
            
        except Exception as e:
            logger.error(f"Add solution error: {str(e)}")
            return {"error": str(e), "success": False}
    
    async def suggest_best_practices(self, scenario: str) -> Dict[str, Any]:
        """
        Suggest best practices for a given scenario
        """
        try:
            prompt = f"""
            You are an expert IT consultant. Provide comprehensive best practices for this scenario.
            
            Scenario: {scenario}
            
            Based on industry standards and the knowledge base, provide:
            1. Key best practices and recommendations
            2. Common pitfalls to avoid
            3. Implementation steps
            4. Monitoring and maintenance guidelines
            5. Related knowledge base articles
            
            Search through this knowledge base for relevant information:
            {json.dumps([{
                'title': article['title'],
                'category': article['category'], 
                'tags': article['tags']
            } for article in self.knowledge_base], indent=2)}
            
            Respond in JSON format:
            {{
                "best_practices": [
                    {{
                        "practice": "specific best practice",
                        "rationale": "why this is important",
                        "implementation": "how to implement this",
                        "priority": "high|medium|low"
                    }}
                ],
                "common_pitfalls": [
                    {{
                        "pitfall": "what to avoid",
                        "consequence": "what happens if you don't avoid it",
                        "prevention": "how to prevent this issue"
                    }}
                ],
                "implementation_roadmap": [
                    {{
                        "phase": "Phase 1: Assessment",
                        "duration": "1-2 weeks",
                        "activities": ["activity 1", "activity 2"],
                        "deliverables": ["deliverable 1", "deliverable 2"]
                    }}
                ],
                "monitoring_guidelines": ["guideline 1", "guideline 2"],
                "related_articles": ["kb-001", "kb-003"],
                "additional_resources": ["external resource 1", "external resource 2"]
            }}
            """
            
            response = await self._call_bedrock(prompt)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Best practices suggestion error: {str(e)}")
            return {"error": str(e)}
    
    async def generate_documentation(self, topic: str) -> Dict[str, Any]:
        """
        Generate comprehensive documentation for a topic
        """
        try:
            prompt = f"""
            Generate comprehensive technical documentation for: {topic}
            
            Create documentation that includes:
            1. Overview and purpose
            2. Prerequisites and requirements
            3. Step-by-step procedures
            4. Configuration examples
            5. Troubleshooting section
            6. Best practices
            7. References and additional resources
            
            Make it suitable for both technical staff and management review.
            
            Respond in JSON format:
            {{
                "title": "documentation title",
                "sections": [
                    {{
                        "heading": "section heading",
                        "content": "detailed section content",
                        "subsections": [
                            {{
                                "subheading": "subsection heading",
                                "content": "subsection content"
                            }}
                        ]
                    }}
                ],
                "document_type": "procedure|policy|guide|reference",
                "target_audience": "technical|management|mixed",
                "estimated_read_time": "15 minutes",
                "last_updated": "{datetime.now().isoformat()}",
                "version": "1.0"
            }}
            """
            
            response = await self._call_bedrock(prompt)
            documentation = json.loads(response)
            
            # Add to knowledge base as a new article
            article_content = self._format_documentation_as_article(documentation)
            new_article = {
                "id": f"kb-doc-{len(self.knowledge_base) + 1:03d}",
                "title": documentation["title"],
                "content": article_content,
                "category": "documentation",
                "tags": ["documentation", topic.lower().replace(" ", "_")],
                "created_at": datetime.now().isoformat(),
                "view_count": 0,
                "helpful_count": 0,
                "document_type": documentation.get("document_type", "guide")
            }
            
            self.knowledge_base.append(new_article)
            
            return {
                **documentation,
                "article_id": new_article["id"],
                "success": True
            }
            
        except Exception as e:
            logger.error(f"Documentation generation error: {str(e)}")
            return {"error": str(e)}
    
    async def get_trending_topics(self) -> Dict[str, Any]:
        """
        Analyze trending topics based on search patterns and view counts
        """
        try:
            # Sort articles by view count and recent activity
            sorted_articles = sorted(
                self.knowledge_base,
                key=lambda x: (x["view_count"], x["helpful_count"]),
                reverse=True
            )
            
            # Analyze categories and tags
            category_stats = {}
            tag_stats = {}
            
            for article in self.knowledge_base:
                category = article["category"]
                category_stats[category] = category_stats.get(category, 0) + article["view_count"]
                
                for tag in article["tags"]:
                    tag_stats[tag] = tag_stats.get(tag, 0) + article["view_count"]
            
            # Get top trending items
            top_categories = sorted(category_stats.items(), key=lambda x: x[1], reverse=True)[:5]
            top_tags = sorted(tag_stats.items(), key=lambda x: x[1], reverse=True)[:10]
            
            return {
                "trending_articles": [
                    {
                        "id": article["id"],
                        "title": article["title"],
                        "category": article["category"],
                        "view_count": article["view_count"],
                        "helpful_count": article["helpful_count"]
                    }
                    for article in sorted_articles[:5]
                ],
                "trending_categories": [
                    {"category": cat, "total_views": views}
                    for cat, views in top_categories
                ],
                "trending_tags": [
                    {"tag": tag, "total_views": views}
                    for tag, views in top_tags
                ],
                "total_articles": len(self.knowledge_base),
                "total_views": sum(article["view_count"] for article in self.knowledge_base),
                "analysis_date": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Trending topics analysis error: {str(e)}")
            return {"error": str(e)}
    
    def _format_documentation_as_article(self, documentation: Dict[str, Any]) -> str:
        """Format structured documentation as article content"""
        content = f"# {documentation['title']}\n\n"
        
        for section in documentation.get("sections", []):
            content += f"## {section['heading']}\n\n"
            content += f"{section['content']}\n\n"
            
            for subsection in section.get("subsections", []):
                content += f"### {subsection['subheading']}\n\n"
                content += f"{subsection['content']}\n\n"
        
        return content
    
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
