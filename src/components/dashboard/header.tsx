import { Menu, Search, Moon, Sun, Bell } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useTheme } from '../../hooks/use-theme';

interface DashboardHeaderProps {
  onMenuClick: () => void;
  title?: string;
}

export function DashboardHeader({ onMenuClick, title = 'Dashboard' }: DashboardHeaderProps) {
  const { toggleTheme, actualTheme } = useTheme();

  return (
    <header className="h-16 lg:h-18 border-b border-border/80 bg-background/80 backdrop-blur-xl sticky top-0 z-30 transition-colors duration-300">
      <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg lg:text-xl font-bold text-foreground">{title}</h1>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="hidden md:block w-64 lg:w-80">
            <Input
              placeholder="Search projects..."
              leftIcon={<Search className="h-4 w-4" />}
              className="h-9"
            />
          </div>

          {/* Theme Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-xl hover:bg-muted/80 transition-all active:scale-90"
            title={`Switch to ${actualTheme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {actualTheme === 'dark' ? (
              <Sun className="h-5 w-5 text-amber-400" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-600" />
            )}
          </Button>

          <Button variant="ghost" size="icon" className="relative rounded-xl hover:bg-muted/80">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
          </Button>
        </div>
      </div>
    </header>
  );
}
