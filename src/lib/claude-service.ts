import type { GenerateRequest, BlueprintContent } from '../types';
import { BLUEPRINT_SECTIONS_LIST } from './mock-blueprint-generator';

const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || '';

export async function generateBlueprintWithClaude(
  req: GenerateRequest,
  onSection: (key: keyof BlueprintContent, content: string) => void,
  signal?: AbortSignal
): Promise<boolean> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error('Claude API Key not found in environment.');
  }

  const systemPrompt = `You are an expert Software Architect and Lead Systems Engineer.
Transform user project ideas into comprehensive, production-ready software development specifications.
Formatting rules:
- Use Markdown with clear headings (###)
- Use tables (| col |) for structured data
- Use bold text for key terms
- Provide actionable, realistic tech architecture details`;

  const prompt = `Project Idea: ${req.projectIdea}
Project Type: ${req.projectType}
Difficulty: ${req.difficulty}
Target Users: ${req.targetUsers || 'General Users'}
Budget: ${req.budget}
Preferred Technologies: ${req.preferredTech.join(', ') || 'Best industry recommendations'}

Generate a detailed 19-section software blueprint spec covering:
1. Problem Statement
2. Objectives
3. Scope
4. Target Users
5. Features Matrix
6. Functional Requirements
7. Non-Functional Requirements
8. Recommended Tech Stack
9. Architecture
10. Database Schema
11. REST API Specs
12. Folder Structure
13. Roadmap
14. Docker Strategy
15. AWS Deployment
16. Estimated Cost
17. Challenges & Mitigations
18. Future Scope
19. GitHub README`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'dangerously-allow-browser': 'true',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 3500,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    }),
    signal,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `Claude API Error (Status ${response.status})`;
    throw new Error(message);
  }

  const data = await response.json();
  const textOutput = data?.content?.[0]?.text || '';

  if (!textOutput) {
    throw new Error('Empty response received from Claude API.');
  }

  // Parse output into sections
  for (const item of BLUEPRINT_SECTIONS_LIST) {
    onSection(item.key, textOutput);
  }

  return true;
}
