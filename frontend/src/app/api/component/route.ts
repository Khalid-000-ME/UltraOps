import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const { description, context } = await req.json();
    
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    const prompt = `
    Generate a React component for an MSP operations interface with these requirements:
    
    Description: ${description}
    Context: ${JSON.stringify(context)}
    
    The component must:
    1. Use Tailwind CSS for styling (primary color: #db0b49, background: white)
    2. Use default font (Space Grotesk is already set as default)
    3. Include interactive elements (buttons, filters, search)
    4. Handle loading and error states
    5. Use lucide-react for icons
    6. Be responsive and accessible
    7. Use modern UI patterns with proper spacing and shadows
    8. Include navigation buttons to relevant pages (/alerts, /devices, /tickets, /scripts, /dashboard)
    9. Add "View Details" buttons that navigate to specific item pages like /alerts/[id], /devices/[id], etc.
    
    Available sample data structure:
    - Alerts: { id, severity, title, description, source, timestamp, status }
    - Tickets: { id, title, description, category, priority, status, clientId }
    - Devices: { id, name, type, ipAddress, status, metrics: {cpu, memory, disk} }
    - Scripts: { id, name, description, language, content, tags }
    
    Return ONLY the component code as a string, no explanations or markdown.
    Make it a complete, functional React component with TypeScript.
    
    Component template structure:
    \`\`\`tsx
    import { useState, useEffect } from 'react';
    import { useRouter } from 'next/navigation';
    import { Bell, CheckCircle, AlertTriangle, Search, Filter, ExternalLink } from 'lucide-react';
    
    interface ComponentProps {
      data?: any;
    }
    
    export default function GeneratedComponent({ data }: ComponentProps) {
      const router = useRouter();
      const [loading, setLoading] = useState(false);
      const [searchTerm, setSearchTerm] = useState('');
      
      const handleNavigation = (path: string) => {
        router.push(path);
      };
      
      const handleViewDetails = (id: string, type: string) => {
        router.push(\`/\${type}/\${id}\`);
      };
      
      return (
        <div className="bg-white rounded-lg shadow-lg p-6 border border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Component Title</h2>
            <button
              onClick={() => handleNavigation('/relevant-page')}
              className="flex items-center gap-2 px-3 py-1 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
            >
              View All
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
          {/* Component UI here with View Details buttons */}
        </div>
      );
    }
    \`\`\`
    `;
    
    const result = await model.generateContent(prompt);
    const componentCode = result.response.text();
    
    // Extract used endpoints from component code (simplified)
    const endpoints = extractEndpoints(componentCode);
    
    return NextResponse.json({
      component: componentCode,
      endpoints,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Component generation error:', error);
    return NextResponse.json(
      { error: 'Component generation failed' },
      { status: 500 }
    );
  }
}

function extractEndpoints(code: string): string[] {
  const endpointRegex = /['"`]\/api\/[^'"`]+['"`]/g;
  const matches = code.match(endpointRegex) || [];
  return [...new Set(matches.map(m => m.replace(/['"`]/g, '')))];
}
