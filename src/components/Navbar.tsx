import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun, Menu, X, Settings } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/projects', label: 'Projects' },
  { path: '/skills', label: 'Skills' },
  { path: '/contact', label: 'Contact' },
];

const LONG_PRESS_DURATION = 60000; // 1 minute in milliseconds

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { incrementHome, incrementProjects, state, checkPassword } = useSecretAccess();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  
  // Long press state for theme toggle
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const handleNavClick = (path: string) => {
    if (path === '/') incrementHome();
    if (path === '/projects') incrementProjects();
    setIsOpen(false);
  };

  const clearTimers = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
      progressInterval.current = null;
    }
    setHoldProgress(0);
    setIsHolding(false);
  };

  const handleThemeButtonDown = () => {
    setIsHolding(true);
    setHoldProgress(0);
    
    // Progress indicator updates every second
    progressInterval.current = setInterval(() => {
      setHoldProgress(prev => Math.min(prev + (100 / 60), 100));
    }, 1000);
    
    // After 1 minute, unlock admin
    longPressTimer.current = setTimeout(() => {
      clearTimers();
      // Unlock admin access
      const savedSettings = localStorage.getItem('portfolio-site-settings');
      const adminPassword = savedSettings 
        ? JSON.parse(savedSettings).adminPassword || '!IamThuHunter!'
        : '!IamThuHunter!';
      checkPassword(adminPassword);
      toast({
        title: "Admin Access Unlocked",
        description: "You now have access to the admin dashboard.",
      });
      navigate('/admin');
    }, LONG_PRESS_DURATION);
  };

  const handleThemeButtonUp = () => {
    // If released before 1 minute, toggle theme
    if (longPressTimer.current) {
      toggleTheme();
    }
    clearTimers();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimers();
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link 
            to="/" 
            onClick={() => handleNavClick('/')}
            className="text-xl md:text-2xl font-bold gradient-text"
          >
            OM.
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === item.path 
                    ? 'text-primary' 
                    : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {/* Admin link - shown when unlocked */}
            {state.isUnlocked && (
              <Link
                to="/admin"
                className={`text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                  location.pathname === '/admin' 
                    ? 'text-primary' 
                    : 'text-muted-foreground'
                }`}
              >
                <Settings className="h-4 w-4" />
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full relative overflow-hidden"
                onMouseDown={handleThemeButtonDown}
                onMouseUp={handleThemeButtonUp}
                onMouseLeave={clearTimers}
                onTouchStart={handleThemeButtonDown}
                onTouchEnd={handleThemeButtonUp}
              >
                {/* Progress indicator for long press */}
                {isHolding && (
                  <div 
                    className="absolute inset-0 bg-primary/20 transition-all duration-1000"
                    style={{ 
                      clipPath: `inset(${100 - holdProgress}% 0 0 0)`,
                    }}
                  />
                )}
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5 relative z-10" />
                ) : (
                  <Moon className="h-5 w-5 relative z-10" />
                )}
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-fade-in">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`block py-3 text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === item.path 
                    ? 'text-primary' 
                    : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {/* Admin link for mobile - shown when unlocked */}
            {state.isUnlocked && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className={`block py-3 text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                  location.pathname === '/admin' 
                    ? 'text-primary' 
                    : 'text-muted-foreground'
                }`}
              >
                <Settings className="h-4 w-4" />
                Admin
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
