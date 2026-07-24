import type { BlueprintContent, GenerateRequest } from '../types';

export const BLUEPRINT_SECTIONS_LIST: { key: keyof BlueprintContent; title: string }[] = [
  { key: 'problem_statement', title: 'Problem Statement' },
  { key: 'objectives', title: 'Objectives' },
  { key: 'scope', title: 'Scope' },
  { key: 'target_users', title: 'Target Users' },
  { key: 'features', title: 'Features' },
  { key: 'functional_requirements', title: 'Functional Requirements' },
  { key: 'non_functional_requirements', title: 'Non-Functional Requirements' },
  { key: 'tech_stack', title: 'Tech Stack' },
  { key: 'architecture', title: 'Architecture' },
  { key: 'database_design', title: 'Database Design' },
  { key: 'api_design', title: 'API Design' },
  { key: 'folder_structure', title: 'Folder Structure' },
  { key: 'roadmap', title: 'Development Roadmap' },
  { key: 'docker_strategy', title: 'Docker Strategy' },
  { key: 'aws_deployment', title: 'AWS Deployment' },
  { key: 'estimated_cost', title: 'Estimated Cost' },
  { key: 'challenges', title: 'Challenges' },
  { key: 'future_scope', title: 'Future Scope' },
  { key: 'readme', title: 'GitHub README' },
];

export async function* streamMockBlueprint(req: GenerateRequest) {
  const idea = req.projectIdea || 'Custom Application';
  const tech = req.preferredTech.length > 0 ? req.preferredTech.join(', ') : 'React, Node.js, PostgreSQL, TailwindCSS';
  const type = req.projectType || 'Web Application';

  const mockContent: Record<keyof BlueprintContent, string> = {
    problem_statement: `### Core Problem Definition
Current workflows lack streamlined automation for **${idea}**. Users experience significant delays, manual overhead, and fragmented data context.

#### Key Pain Points:
- **Inefficient Processes**: Fragmented tools require manual context switching.
- **Data Silos**: Poor integration leads to inconsistent records.
- **Scalability Bottlenecks**: Legacy systems fail under high concurrent usage.

> **Impact**: Modern teams require an integrated, high-performance ${type} to automate operations and maximize productivity.`,

    objectives: `### Primary Objectives
1. **Automate Core Workflows**: Reduce processing time by up to **65%**.
2. **Seamless UI/UX**: Deliver a responsive, intuitive interface tailored for target users.
3. **High Reliability**: Ensure 99.9% uptime with robust error handling and monitoring.

### Secondary Objectives
- Enable real-time notifications and activity history tracking.
- Provide comprehensive export and reporting capabilities.`,

    scope: `### In-Scope (MVP & V1)
- User Authentication & Role-Based Access Control (RBAC).
- Primary dashboard for tracking and managing **${idea}**.
- Integrated API gateway and database structure.
- Responsive mobile & desktop interface.

### Out-of-Scope (Future Iterations)
- Custom legacy system connectors.
- On-premise hardware appliances.`,

    target_users: `### User Personas
#### Persona 1: Operational Manager
- **Needs**: Real-time status visibility, analytical reporting, user management.
- **Goal**: Optimize team output and eliminate process bottlenecks.

#### Persona 2: End User / Customer
- **Needs**: Fast execution, clear interface, minimal setup required.
- **Goal**: Complete tasks efficiently with immediate feedback.`,

    features: `### Core Feature Matrix

| Feature | Category | Priority | Target Sprint |
| :--- | :--- | :--- | :--- |
| Smart Dashboard | Core UI | **P0 (Must Have)** | Sprint 1 |
| Workflow Automation | Logic Engine | **P0 (Must Have)** | Sprint 2 |
| Analytics & History | Reporting | **P1 (High)** | Sprint 3 |
| Notification Hub | Communication | **P2 (Medium)** | Sprint 4 |`,

    functional_requirements: `### Functional Requirements Specs
- **FR-001**: System must support user registration, sign-in, and password reset.
- **FR-002**: System must enable creation, modification, and deletion of project items.
- **FR-003**: System must stream real-time updates and status notifications.
- **FR-004**: System must provide filtering, search indexing, and pagination.`,

    non_functional_requirements: `### Performance & Security (NFR)
- **NFR-001 (Latency)**: API response time under **200ms** for 95% of read requests.
- **NFR-002 (Security)**: All transport data encrypted with TLS 1.3; passwords hashed with bcrypt.
- **NFR-003 (Scalability)**: System auto-scales up to 10,000 concurrent sessions.`,

    tech_stack: `### Tech Stack Architecture

| Layer | Recommended Technology | Justification |
| :--- | :--- | :--- |
| **Frontend** | React + TypeScript + TailwindCSS | Fast rendering, strong type safety, responsive design system. |
| **Backend** | Node.js / Express or Edge Functions | Asynchronous I/O handling, rapid API development. |
| **Database** | PostgreSQL / Supabase | Relational integrity, ACID compliance, built-in row level security. |
| **Tooling** | Vite + Docker + GitHub Actions | High-speed hot reloading, containerized deployment, automated CI/CD. |

**Preferred Technologies Specified**: \`${tech}\``,

    architecture: `### System Architecture Diagram

\`\`\`
[ Client Web / Mobile ]
        │  HTTPS / WSS
        ▼
[ API Gateway / CDN ]
        │
  ┌─────┴────────────────────────┐
  ▼                              ▼
[ Node/Express API ]    [ Supabase Auth & DB ]
  │                              │
  ├──────► [ Redis Cache ]       │
  └──────► [ Database Store ] ◄──┘
\`\`\`

### Key Architectural Decisions
- **Decoupled Architecture**: Frontend and Backend communicate strictly via REST / GraphQL contracts.
- **Stateless Micro-services**: Allows horizontal scaling behind a load balancer.`,

    database_design: `### Database Schema Specification

\`\`\`sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects Table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  project_type VARCHAR(50),
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
\`\`\``,

    api_design: `### Core REST Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| \`GET\` | \`/api/v1/projects\` | Fetch all projects for authenticated user | Yes |
| \`POST\` | \`/api/v1/projects\` | Create new blueprint project | Yes |
| \`GET\` | \`/api/v1/projects/:id\` | Retrieve specific project detail | Yes |
| \`DELETE\`| \`/api/v1/projects/:id\` | Delete existing project | Yes |`,

    folder_structure: `### Recommended Repository Structure

\`\`\`
project-root/
├── src/
│   ├── components/       # Reusable UI Components
│   │   ├── dashboard/    # Sidebar, Header, Widgets
│   │   └── ui/           # Buttons, Cards, Inputs
│   ├── hooks/            # Custom React Hooks
│   ├── pages/            # Route Pages (Dashboard, Settings)
│   ├── lib/              # API Clients & Utility Stores
│   └── types/            # TypeScript Interfaces & Models
├── public/               # Static Assets
├── supabase/             # Database Migrations & Edge Functions
├── package.json          # Project Dependencies
└── vite.config.ts        # Vite Build Configuration
\`\`\``,

    roadmap: `### Development Roadmap Timeline

#### Phase 1: MVP Core (Weeks 1 - 3)
- Database schema setup and authentication flow.
- Core dashboard layout and primary entity CRUD APIs.

#### Phase 2: Enhanced Logic & Integrations (Weeks 4 - 6)
- Workflow engine integration, real-time updates, and search filters.

#### Phase 3: Testing & Deployment (Weeks 7 - 8)
- Automated unit testing, security audits, and production container deployment.`,

    docker_strategy: `### Docker Setup

\`\`\`dockerfile
# Multi-stage Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
\`\`\``,

    aws_deployment: `### AWS Deployment Architecture
- **Frontend**: AWS CloudFront CDN + S3 Bucket for static asset hosting.
- **Backend / API**: AWS ECS (Elastic Container Service) or AWS Lambda serverless functions.
- **Database**: AWS RDS PostgreSQL with Multi-AZ replication.
- **Security**: AWS WAF (Web Application Firewall) + AWS Certificate Manager SSL.`,

    estimated_cost: `### Budget Estimation (${req.budget || 'Medium'} Range)

| Category | Monthly Cost | Notes |
| :--- | :--- | :--- |
| Cloud Hosting (AWS/Vercel) | $20 - $50 | Scalable compute and CDN bandwidth |
| Database Managed Service | $15 - $35 | Managed PostgreSQL instance |
| Third-Party Services/APIs | $10 - $30 | Email delivery, DNS, domain SSL |
| **Total Estimated** | **~$45 - $115 / month** | Low initial footprint, scales with usage |`,

    challenges: `### Potential Risks & Mitigations
- **Challenge 1: High Latency under Load**  
  *Mitigation*: Implement Redis caching layer for frequent read queries.
- **Challenge 2: Data Schema Evolution**  
  *Mitigation*: Use strict migration scripts with version control (Supabase CLI / Prisma).`,

    future_scope: `### Next Generation Enhancements
- AI-driven predictive insights and automated recommendation engine.
- Mobile native application for iOS and Android using React Native.
- Webhook ecosystem for third-party developer integrations.`,

    readme: `# ${req.projectIdea.slice(0, 40)}

> A state-of-the-art ${type} built with modern performance standards.

## 🚀 Features
- **Smart Dashboard**: Comprehensive overview and analytics.
- **Automated Workflows**: Engineered for speed and efficiency.
- **Secure Architecture**: Built with modern security and data isolation.

## 🛠️ Quick Start
\`\`\`bash
# Clone the repository
git clone https://github.com/your-repo/project.git

# Install dependencies
npm install

# Start local dev server
npm run dev
\`\`\``,
  };

  for (const item of BLUEPRINT_SECTIONS_LIST) {
    yield {
      event: 'section',
      key: item.key,
      title: item.title,
      content: mockContent[item.key],
    };
    await new Promise((r) => setTimeout(r, 120));
  }
}
