import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface GenerateRequest {
  projectIdea: string;
  projectType: string;
  difficulty: string;
  targetUsers: string;
  budget: string;
  preferredTech: string[];
}

const BLUEPRINT_SECTIONS = [
  {
    key: "problem_statement",
    title: "Problem Statement",
    prompt: `Analyze the core problem this software aims to solve. Be specific and concise.
Format with:
- A clear problem definition
- Current pain points
- Impact of the problem
Use professional formatting with bullet points.`
  },
  {
    key: "objectives",
    title: "Objectives",
    prompt: `Define clear, measurable objectives for this project.
Format as a numbered list with:
- Primary objectives (3-5)
- Secondary objectives (2-3)
- Success metrics
Be specific and actionable.`
  },
  {
    key: "scope",
    title: "Project Scope",
    prompt: `Define the project scope including:
- In-scope features and functionalities
- Out-of-scope items
- Boundaries and constraints
- MVP vs full product considerations
Use clear sections and bullet points.`
  },
  {
    key: "target_users",
    title: "Target Users",
    prompt: `Create detailed user personas including:
- Primary user segments (2-3 personas)
- Demographics
- Pain points
- Goals and motivations
- User stories
Format as structured profiles.`
  },
  {
    key: "features",
    title: "Features",
    prompt: `List all features categorized by:
- Core/Must-have features (MVP)
- Important features (Phase 2)
- Nice-to-have features (Future)
For each feature include: name, description, priority, estimated effort.
Use tables for organization.`
  },
  {
    key: "functional_requirements",
    title: "Functional Requirements",
    prompt: `Define detailed functional requirements:
- Authentication & Authorization
- Core business logic
- Data management
- External integrations
- UI/UX requirements
Use FR-001, FR-002 numbering format.`
  },
  {
    key: "non_functional_requirements",
    title: "Non-Functional Requirements",
    prompt: `Define non-functional requirements:
- Performance requirements
- Scalability requirements
- Security requirements
- Reliability requirements
- Maintainability requirements
Use NFR-001, NFR-002 numbering format with specific metrics.`
  },
  {
    key: "tech_stack",
    title: "Recommended Tech Stack",
    prompt: `Recommend a complete tech stack with:
- Frontend: framework, libraries, tooling
- Backend: framework, runtime, libraries
- Database: type, specific technology
- DevOps: CI/CD, deployment
- Third-party services/APIs
For each choice, provide rationale.
Format as a detailed table.`
  },
  {
    key: "architecture",
    title: "Software Architecture",
    prompt: `Design the software architecture including:
- High-level architecture pattern (microservices, monolith, etc.)
- System components diagram (ASCII)
- Data flow description
- Key design decisions
- Design patterns to use
Be detailed and professional.`
  },
  {
    key: "database_design",
    title: "Database Design",
    prompt: `Create a comprehensive database design:
- Entity Relationship description
- Core tables with columns and types
- Relationships between entities
- Indexes strategy
- Data constraints
Format with clear table definitions.`
  },
  {
    key: "api_design",
    title: "REST API Design",
    prompt: `Design the REST API with:
- API endpoint structure
- Core endpoints (CRUD operations)
- Authentication mechanism
- Request/Response formats
- Error handling standards
- API versioning strategy
Format with HTTP method, path, description table.`
  },
  {
    key: "folder_structure",
    title: "Recommended Folder Structure",
    prompt: `Create a production-ready folder structure:
- Root level organization
- Frontend structure
- Backend structure
- Shared/config structure
- Best practices for organization
Show as a tree structure with explanations.`
  },
  {
    key: "roadmap",
    title: "Development Roadmap",
    prompt: `Create a development roadmap with:
- Phase breakdown (4-6 phases)
- Each phase: goals, deliverables, timeline
- Milestones
- Team requirements
- Risk considerations
Format as a structured timeline with weeks/sprints.`
  },
  {
    key: "docker_strategy",
    title: "Docker Strategy",
    prompt: `Provide Docker implementation strategy:
- Dockerfile structure for each service
- Docker Compose configuration approach
- Multi-stage build recommendations
- Volume and network strategy
- Development vs production considerations
Include sample Dockerfile snippets.`
  },
  {
    key: "aws_deployment",
    title: "AWS Deployment Plan",
    prompt: `Create AWS deployment architecture:
- Recommended AWS services
- Architecture diagram (ASCII)
- Cost optimization strategies
- Security best practices
- Monitoring and logging
- Backup and disaster recovery
Be specific with AWS service names.`
  },
  {
    key: "estimated_cost",
    title: "Estimated Cost",
    prompt: `Provide cost estimation including:
- Development costs (time-based)
- AWS infrastructure costs (monthly)
- Third-party service costs
- Maintenance costs
- Total budget range
Format as detailed tables with assumptions.`
  },
  {
    key: "challenges",
    title: "Potential Challenges",
    prompt: `Identify potential challenges:
- Technical challenges
- Resource challenges
- Timeline risks
- Integration risks
- Mitigation strategies for each
Be honest and thorough.`
  },
  {
    key: "future_scope",
    title: "Future Scope",
    prompt: `Outline future possibilities:
- Feature enhancements
- Scaling opportunities
- Technology upgrades
- Business expansion
- AI/ML integration possibilities
Be visionary but realistic.`
  },
  {
    key: "readme",
    title: "GitHub README",
    prompt: `Create a professional GitHub README:
- Project title and badges
- Quick description
- Features list
- Installation instructions
- Usage guide
- API documentation summary
- Contributing guidelines
- License suggestion
Use proper Markdown formatting with headers, code blocks, and badges.`
  }
];

const SYSTEM_PROMPT = `You are an expert Software Architect and Technical Lead with 15+ years of experience in building enterprise-grade software systems.
Your role is to transform software project ideas into comprehensive, production-ready development blueprints.

Output Guidelines:
1. Use proper Markdown formatting with # for main headings, ## for subheadings
2. Use bullet points (-) for lists
3. Use numbered lists for steps or sequences
4. Use **bold** for emphasis on important terms
5. Use tables with | columns | for structured data
6. Use code blocks with \`\`\`language for code snippets
7. Use \`inline code\` for technical terms
8. Use > blockquotes for important notes
9. Include ASCII diagrams where appropriate
10. Be professional, detailed, and practical
11. Every section should be comprehensive and actionable`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  let body: GenerateRequest;
  try {
    body = await req.json();
  } catch (e) {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const { projectIdea, projectType, difficulty, targetUsers, budget, preferredTech } = body;

  if (!projectIdea) {
    return new Response(
      JSON.stringify({ error: "Project idea is required" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
  if (!openaiApiKey) {
    return new Response(
      JSON.stringify({ error: "OpenAI API key not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      const sendEvent = (event: string, data: object) => {
        const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(message));
      };

      sendEvent("start", { message: "Starting blueprint generation..." });

      try {
        for (const section of BLUEPRINT_SECTIONS) {
          sendEvent("section", { key: section.key, title: section.title });

          const contextInfo = `
Project Idea: ${projectIdea}
Project Type: ${projectType || "Web Application"}
Difficulty Level: ${difficulty || "Intermediate"}
Target Users: ${targetUsers || "General users"}
Budget Range: ${budget || "Medium"}
Preferred Technologies: ${preferredTech?.length > 0 ? preferredTech.join(", ") : "Open to recommendations"}`;

          const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${openaiApiKey}`,
            },
            body: JSON.stringify({
              model: "gpt-4o",
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                {
                  role: "user",
                  content: `${contextInfo}

${section.prompt}

Now generate the "${section.title}" section for this project. Make it comprehensive and professional.`
                }
              ],
              stream: true,
              temperature: 0.7,
              max_tokens: 2000,
            }),
          });

          if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
          }

          const reader = response.body?.getReader();
          if (!reader) throw new Error("No response body");

          let accumulatedContent = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = new TextDecoder().decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                if (data === "[DONE]") continue;

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content || "";
                  if (content) {
                    accumulatedContent += content;
                    sendEvent("content", { key: section.key, content, accumulated: accumulatedContent });
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }

          sendEvent("section_complete", { key: section.key, content: accumulatedContent });

          // Small delay between sections
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        sendEvent("end", { message: "Blueprint generation complete" });
        controller.close();
      } catch (error) {
        sendEvent("error", { message: error.message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      ...corsHeaders,
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
});
