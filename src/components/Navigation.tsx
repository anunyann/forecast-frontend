import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, TrendingUp, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navigation() {
  const { logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { href: '/forecasts', label: 'Forecasts', icon: TrendingUp },
    { href: '/adhoc', label: 'Ad-hoc Prediction', icon: Zap },
  ];

  return (
    <header className="border-b border-dashboard-border bg-dashboard-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-info rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Forecasting Dashboard</h1>
            </div>
            <nav className="flex items-center gap-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} to={href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "flex items-center gap-2",
                      location.pathname === href && "bg-accent text-accent-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className="border-dashboard-border hover:bg-destructive hover:text-destructive-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}