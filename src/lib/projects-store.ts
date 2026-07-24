import { supabase } from './supabase';
import type { Project } from '../types';

const LOCAL_STORAGE_KEY = 'promptforge_projects';

export const getStoredProjects = async (): Promise<Project[]> => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    // ignore
  }

  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {
      return [];
    }
  }
  return [];
};

export const saveProjectToStore = async (
  projectData: Omit<Project, 'id' | 'created_at' | 'updated_at'>
): Promise<Project> => {
  const newProject: Project = {
    ...projectData,
    id: 'proj_' + Math.random().toString(36).substring(2, 10),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_favorite: projectData.is_favorite || false,
  };

  try {
    const { data, error } = await supabase
      .from('projects')
      .insert({
        user_id: projectData.user_id,
        title: projectData.title,
        description: projectData.description,
        project_type: projectData.project_type,
        difficulty: projectData.difficulty,
        target_users: projectData.target_users,
        budget: projectData.budget,
        preferred_tech: projectData.preferred_tech,
        blueprint: projectData.blueprint,
      })
      .select()
      .single();

    if (!error && data) {
      return data;
    }
  } catch (err) {
    // ignore
  }

  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  const projects: Project[] = local ? JSON.parse(local) : [];
  projects.unshift(newProject);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
  return newProject;
};

export const deleteStoredProject = async (id: string): Promise<void> => {
  try {
    await supabase.from('projects').delete().eq('id', id);
  } catch (err) {
    // ignore
  }

  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (local) {
    try {
      const projects: Project[] = JSON.parse(local);
      const updated = projects.filter((p) => p.id !== id);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
  }
};

export const toggleFavoriteProject = async (id: string, isFavorite: boolean): Promise<boolean> => {
  const nextFavorite = !isFavorite;
  try {
    await supabase.from('projects').update({ is_favorite: nextFavorite }).eq('id', id);
  } catch (err) {
    // ignore
  }

  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (local) {
    try {
      const projects: Project[] = JSON.parse(local);
      const updated = projects.map((p) => (p.id === id ? { ...p, is_favorite: nextFavorite } : p));
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
  }

  return nextFavorite;
};
