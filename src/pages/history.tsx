import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, FileText, Clock, Star, Trash2, Search } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Skeleton } from '../components/ui/skeleton';
import { Sidebar } from '../components/dashboard/sidebar';
import { DashboardHeader } from '../components/dashboard/header';
import { useAuth } from '../hooks/use-auth';
import { toast } from '../hooks/use-toast';
import { formatDate, truncate } from '../lib/utils';
import type { Project } from '../types';
import { AnimatedBackground } from '../components/ui/animated-bg';
import {
  getStoredProjects,
  deleteStoredProject,
  toggleFavoriteProject,
} from '../lib/projects-store';

export function HistoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar-open');
      if (saved !== null) return JSON.parse(saved);
      return window.innerWidth >= 1024;
    }
    return false;
  });

  const handleToggleSidebar = (value: boolean) => {
    setSidebarOpen(value);
    localStorage.setItem('sidebar-open', JSON.stringify(value));
  };
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await getStoredProjects();
      setProjects(data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      await deleteStoredProject(id);
      setProjects(projects.filter((p) => p.id !== id));
      toast({
        title: 'Deleted',
        description: 'Project deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete project',
        variant: 'destructive',
      });
    }
  };

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    try {
      const updatedStatus = await toggleFavoriteProject(id, isFavorite);
      setProjects(
        projects.map((p) =>
          p.id === id ? { ...p, is_favorite: updatedStatus } : p
        )
      );
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update favorite',
        variant: 'destructive',
      });
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background flex text-foreground">
      <AnimatedBackground />
      <Sidebar open={sidebarOpen} onClose={() => handleToggleSidebar(false)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <DashboardHeader onMenuClick={() => handleToggleSidebar(!sidebarOpen)} title="History" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-16">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Search saved blueprints..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <Link to="/dashboard/new">
                <Button leftIcon={<Plus className="h-4 w-4" />} className="w-full sm:w-auto shadow-md">
                  New Blueprint
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3" />
                  </Card>
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <Card className="p-8 sm:p-12 text-center border border-border/80 my-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-lg font-bold mb-2">
                  {search ? 'No matching blueprints found' : 'No blueprints in history yet'}
                </h4>
                <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                  {search
                    ? 'Try broadening your search criteria'
                    : 'Generate and save blueprints to access them anytime here'}
                </p>
                {!search && (
                  <Link to="/dashboard/new">
                    <Button size="lg" className="px-8 shadow-lg shadow-primary/20">
                      Create Blueprint
                    </Button>
                  </Link>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProjects.map((project, i) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card className="p-6 group relative border border-border/80 hover:border-primary/50 transition-colors h-full flex flex-col justify-between">
                      <div>
                        <div className="absolute top-4 right-4 flex gap-2">
                          <button
                            onClick={() => handleToggleFavorite(project.id, project.is_favorite)}
                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            title={project.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Star
                              className={`h-4 w-4 ${
                                project.is_favorite
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-muted-foreground'
                              }`}
                            />
                          </button>
                          <button
                            onClick={() => handleDelete(project.id)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                            title="Delete project"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <Badge variant="secondary" className="mb-3 capitalize">
                          {project.project_type.replace('-', ' ')}
                        </Badge>
                        <h4 className="font-semibold text-lg mb-2 pr-16 leading-tight">
                          {truncate(project.title, 60)}
                        </h4>
                        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground pt-4 border-t border-border/40">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(project.created_at)}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
