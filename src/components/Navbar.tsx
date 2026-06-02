import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Menu, X, Settings } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import PasswordModal from '@/components/PasswordModal';

const navItems = [
  { path: '/', label: 'Home', arLabel: 'الرئيسية' },
  { path: '/about', label: 'About', arLabel: 'حولي' },
  { path: '/projects', label: 'Projects', arLabel: 'مشاريعي' },
  { path: '/skills', label: 'Skills', arLabel: 'مهاراتي' },
  { path: '/contact', label: 'Contact', arLabel: 'تواصل' },
];

const LONG_PRESS_DURATION = 10000; // 10 seconds in milliseconds
const PROGRESS_INTERVAL_MS = 100;

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { incrementHome, incrementProjects, state } = useSecretAccess();
  const { settings } = useSiteSettings();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const { toast } = useToast();
  
  // Long press state for theme toggle
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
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

    // Progress indicator updates smoothly over the full duration
    progressInterval.current = setInterval(() => {
      setHoldProgress(prev => Math.min(prev + (100 * PROGRESS_INTERVAL_MS) / LONG_PRESS_DURATION, 100));
    }, PROGRESS_INTERVAL_MS);

    // After 10 seconds, show password modal
    longPressTimer.current = setTimeout(() => {
      clearTimers();
      toast({
        title: "Admin Access",
        description: "Enter password to continue.",
      });
      setShowPasswordModal(true);
    }, LONG_PRESS_DURATION);
  };

  const handleThemeButtonUp = () => {
    // If released before the long-press duration, toggle theme
    if (longPressTimer.current) {
      toggleTheme();
    }
    clearTimers();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Get initials from owner name for fallback
  const getInitials = () => {
    const parts = t(settings.ownerName).split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}.`.toUpperCase();
    }
    return parts[0]?.substring(0, 2).toUpperCase() || 'OM';
  };

  const isNavActive = (path: string) => {
    if (path === '/projects') {
      return location.pathname === '/projects' || location.pathname.startsWith('/projects/');
    }

    return location.pathname === path;
  };

  return (
    <nav className="fixed top-3 inset-x-0 z-50 px-3 md:px-6">
      <div className="mx-auto w-full max-w-6xl rounded-2xl md:rounded-full border border-border/60 bg-background/80 backdrop-blur-2xl shadow-[0_12px_50px_-22px_hsl(var(--primary))]">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:h-16 md:px-6 md:py-0">
          <Link 
            to="/" 
            onClick={() => handleNavClick('/')}
            className="flex items-center"
          >
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt={t(settings.ownerName)} 
                className="h-8 md:h-10 w-auto object-contain"
              />
            ) : (
              <span className="text-xl md:text-2xl font-bold gradient-text">
                {getInitials()}
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2 rounded-full bg-secondary/60 p-1">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  isNavActive(item.path) 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'text-muted-foreground hover:text-primary hover:bg-background/70'
                }`}
              >
                {language === 'ar' ? item.arLabel : item.label}
              </Link>
            ))}
            {/* Admin link - shown when unlocked */}
            {state.isUnlocked && (
              <Link
                to="/admin"
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1 ${
                  isNavActive('/admin') 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'text-muted-foreground hover:text-primary hover:bg-background/70'
                }`}
              >
                <Settings className="h-4 w-4" />
                {language === 'ar' ? 'الإدارة' : 'Admin'}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-secondary/50 p-1 md:rounded-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="font-semibold text-sm rounded-full px-3"
            >
              {language === 'en' ? 'عربي' : 'EN'}
            </Button>
            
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
              className="md:hidden rounded-xl"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden mx-3 mb-3 mt-1 rounded-2xl border border-border/50 bg-background/95 p-3 animate-fade-in shadow-lg">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`block py-2.5 px-3 rounded-xl text-sm font-medium transition-colors ${
                  isNavActive(item.path) 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-primary hover:bg-secondary/60'
                }`}
              >
                {language === 'ar' ? item.arLabel : item.label}
              </Link>
            ))}
            {/* Admin link for mobile - shown when unlocked */}
            {state.isUnlocked && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className={`block py-2.5 px-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-1 ${
                  isNavActive('/admin') 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-primary hover:bg-secondary/60'
                }`}
              >
                <Settings className="h-4 w-4" />
                {language === 'ar' ? 'الإدارة' : 'Admin'}
              </Link>
            )}
          </div>
        )}
      </div>
      
      {/* Password Modal */}
      <PasswordModal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
    </nav>
  );
};

export default Navbar;
