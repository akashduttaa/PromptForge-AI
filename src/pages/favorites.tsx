import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Sidebar } from '../components/dashboard/sidebar';
import { DashboardHeader } from '../components/dashboard/header';
import { useAuth } from '../hooks/use-auth';
import { toast } from '../hooks/use-toast';
import { formatDate, truncate } from '../lib/utils';
import type { Project } from '../types';
import { AnimatedBackground } from '../components/ui/animated-bg';
import { getStoredProjects, toggleFavoriteProject } from '../lib/projects-store';

export function FavoritesPage() {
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
  const { user } = useAuth();

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const allProjects = await getStoredProjects();
      setProjects(allProjects.filter((p) => p.is_favorite));
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (id: string) => {
    try {
      await toggleFavoriteProject(id, true);
      setProjects(projects.filter((p) => p.id !== id));
      toast({
        title: 'Removed',
        description: 'Removed from favorites',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove from favorites',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex text-foreground">
      <AnimatedBackground />
      <Sidebar open={sidebarOpen} onClose={() => handleToggleSidebar(false)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <DashboardHeader onMenuClick={() => handleToggleSidebar(!sidebarOpen)} title="Favorites" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-16">
          <div className="max-w-7xl mx-auto space-y-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3" />
                  </Card>
                ))}
              </div>
            ) : projects.length === 0 ? (
              <Card className="p-8 sm:p-12 text-center border border-border/80 my-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-yellow-500/10 flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-yellow-500 fill-yellow-500/20" />
                </div>
                <h4 className="text-lg font-bold mb-2">No favorites yet</h4>
                <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                  Star your favorite blueprints to access them quickly anytime
                </p>
                <Link to="/dashboard/history">
                  <Button size="lg" className="px-8 shadow-md">Browse Blueprints</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map((project, i) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card className="p-6 group relative border border-border/80 hover:border-yellow-500/40 transition-colors h-full flex flex-col justify-between">
                      <div>
                        <div className="absolute top-4 right-4">
                          <button
                            onClick={() => handleRemoveFavorite(project.id)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-yellow-500 hover:text-destructive transition-colors"
                            title="Remove from favorites"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <Badge variant="secondary" className="mb-3 capitalize">
                          {project.project_type.replace('-', ' ')}
                        </Badge>
                        <h4 className="font-semibold text-lg mb-2 pr-12 leading-tight">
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
