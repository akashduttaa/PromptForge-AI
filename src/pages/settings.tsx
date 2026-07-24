import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Moon, Sun, Shield, Trash2, Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import { Sidebar } from '../components/dashboard/sidebar';
import { DashboardHeader } from '../components/dashboard/header';
import { useAuth } from '../hooks/use-auth';
import { useTheme } from '../hooks/use-theme';
import { toast } from '../hooks/use-toast';
import { AnimatedBackground } from '../components/ui/animated-bg';

export function SettingsPage() {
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
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast({
      title: 'Saved',
      description: 'Your profile has been updated',
    });
    setSaving(false);
  };

  const handleDeleteAccount = () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      toast({
        title: 'Account Deletion',
        description: 'Account deletion feature coming soon',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AnimatedBackground />
      <div className="flex">
        <Sidebar open={sidebarOpen} onClose={() => handleToggleSidebar(false)} />

        <div className="flex-1 flex flex-col min-h-screen">
          <DashboardHeader onMenuClick={() => handleToggleSidebar(!sidebarOpen)} title="Settings" />

          <main className="flex-1 p-4 lg:p-6">
            <div className="max-w-3xl mx-auto space-y-6">
              {/* Profile Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <User className="h-6 w-6 text-primary" />
                    <h3 className="text-lg font-semibold">Profile</h3>
                  </div>

                  <div className="space-y-4">
                    <Input
                      label="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input label="Email" value={user?.email || ''} disabled />
                    <Button onClick={handleSaveProfile} loading={saving}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </Card>
              </motion.div>

              {/* Appearance Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    {theme === 'dark' ? (
                      <Moon className="h-6 w-6 text-primary" />
                    ) : (
                      <Sun className="h-6 w-6 text-primary" />
                    )}
                    <h3 className="text-lg font-semibold">Appearance</h3>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      variant={theme === 'light' ? 'default' : 'outline'}
                      onClick={() => setTheme('light')}
                      className="flex-1"
                    >
                      <Sun className="h-4 w-4 mr-2" />
                      Light
                    </Button>
                    <Button
                      variant={theme === 'dark' ? 'default' : 'outline'}
                      onClick={() => setTheme('dark')}
                      className="flex-1"
                    >
                      <Moon className="h-4 w-4 mr-2" />
                      Dark
                    </Button>
                    <Button
                      variant={theme === 'system' ? 'default' : 'outline'}
                      onClick={() => setTheme('system')}
                      className="flex-1"
                    >
                      System
                    </Button>
                  </div>
                </Card>
              </motion.div>

              {/* Danger Zone */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="p-6 border-destructive/50">
                  <div className="flex items-center gap-3 mb-6">
                    <Shield className="h-6 w-6 text-destructive" />
                    <h3 className="text-lg font-semibold text-destructive">Danger Zone</h3>
                  </div>

                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    leftIcon={<Trash2 className="h-4 w-4" />}
                  >
                    Delete Account
                  </Button>
                </Card>
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
