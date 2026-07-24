export interface User {
  id: string;
  email: string;
  created_at: string;
  full_name?: string;
  avatar_url?: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string;
  project_type: ProjectType;
  difficulty: Difficulty;
  target_users: string;
  budget: string;
  preferred_tech: string[];
  blueprint: BlueprintContent;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export type ProjectType =
  | 'web-app'
  | 'mobile-app'
  | 'desktop-app'
  | 'api'
  | 'microservice'
  | 'cli-tool'
  | 'ai-ml'
  | 'blockchain'
  | 'iot'
  | 'other';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface BlueprintContent {
  problem_statement?: string;
  objectives?: string;
  scope?: string;
  target_users?: string;
  features?: string;
  functional_requirements?: string;
  non_functional_requirements?: string;
  tech_stack?: string;
  architecture?: string;
  database_design?: string;
  api_design?: string;
  folder_structure?: string;
  roadmap?: string;
  docker_strategy?: string;
  aws_deployment?: string;
  estimated_cost?: string;
  challenges?: string;
  future_scope?: string;
  readme?: string;
}

export interface BlueprintSection {
  id: string;
  title: string;
  key: keyof BlueprintContent;
  icon: string;
  description: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}

export interface AppState {
  user: User | null;
  isLoading: boolean;
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
}

export interface GenerateRequest {
  projectIdea: string;
  projectType: ProjectType;
  difficulty: Difficulty;
  targetUsers: string;
  budget: string;
  preferredTech: string[];
}

export interface StreamMessage {
  type: 'start' | 'section' | 'content' | 'end' | 'error';
  section?: keyof BlueprintContent;
  content?: string;
  message?: string;
}
