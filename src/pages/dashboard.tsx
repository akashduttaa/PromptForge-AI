import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, History, Star, FileText, Clock, ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Sidebar } from '../components/dashboard/sidebar';
import { DashboardHeader } from '../components/dashboard/header';
import { useAuth } from '../hooks/use-auth';
import { toast } from '../hooks/use-toast';
import { formatDate, truncate, cn } from '../lib/utils';
import type { Project } from '../types';
import { AnimatedBackground } from '../components/ui/animated-bg';
import {
  getStoredProjects,
  deleteStoredProject,
  toggleFavoriteProject,
} from '../lib/projects-store';

export function DashboardPage() {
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
    fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await getStoredProjects();
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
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

  const stats = [
    { label: 'Total Blueprints', value: projects.length, icon: FileText, color: 'text-blue-500' },
    { label: 'Favorites', value: projects.filter((p) => p.is_favorite).length, icon: Star, color: 'text-yellow-500' },
  ];

  return (
    <div className="min-h-screen bg-background flex text-foreground">
      <AnimatedBackground />
      <Sidebar open={sidebarOpen} onClose={() => handleToggleSidebar(false)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <DashboardHeader
          onMenuClick={() => handleToggleSidebar(!sidebarOpen)}
          title="Dashboard"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-16">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Welcome Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                Welcome back, {user?.user_metadata?.full_name || 'Developer'}! 👋
              </h2>
              <p className="text-muted-foreground">
                Ready to transform your software ideas into production blueprints?
              </p>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
            >
              <Link to="/dashboard/new">
                <Card hover className="p-6 group cursor-pointer h-full border border-border/80">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md">
                    <Plus className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">New Blueprint</h3>
                  <p className="text-sm text-muted-foreground">
                    Start a new AI-powered blueprint generation
                  </p>
                </Card>
              </Link>

              <Link to="/dashboard/history">
                <Card hover className="p-6 group cursor-pointer h-full border border-border/80">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <History className="h-6 w-6 text-blue-500" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">View History</h3>
                  <p className="text-sm text-muted-foreground">
                    Access all your previous blueprints
                  </p>
                </Card>
              </Link>

              <Link to="/dashboard/favorites">
                <Card hover className="p-6 group cursor-pointer h-full border border-border/80 sm:col-span-2 md:col-span-1">
                  <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Star className="h-6 w-6 text-yellow-500" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">Favorites</h3>
                  <p className="text-sm text-muted-foreground">
                    Quick access to your starred blueprints
                  </p>
                </Card>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {stats.map((stat) => (
                <Card key={stat.label} className="p-4 border border-border/80">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-muted/60">
                      <stat.icon className={cn('h-6 w-6', stat.color)} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </motion.div>

            {/* Recent Projects */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Recent Blueprints</h3>
                <Link to="/dashboard/history">
                  <Button variant="ghost" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    View All
                  </Button>
                </Link>
              </div>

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
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="text-lg font-bold mb-2">No blueprints created yet</h4>
                  <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                    Create your first AI blueprint to start generating software specifications
                  </p>
                  <Link to="/dashboard/new">
                    <Button size="lg" className="px-8 shadow-lg shadow-primary/20">
                      Create First Blueprint
                    </Button>
                  </Link>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projects.slice(0, 6).map((project) => (
                    <Card key={project.id} className="p-6 group relative border border-border/80 hover:border-primary/50 transition-colors">
                      <div className="absolute top-4 right-4 flex gap-2">
                        <button
                          onClick={() => handleToggleFavorite(project.id, project.is_favorite)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title={project.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                        >
                          <Star
                            className={cn(
                              'h-4 w-4',
                              project.is_favorite
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-muted-foreground'
                            )}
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
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {project.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-auto">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(project.created_at)}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
