import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

interface SecretAccessState {
  homeClicks: number;
  projectsClicks: number;
  isUnlocked: boolean;
}

interface SecretAccessContextType {
  state: SecretAccessState;
  incrementHome: () => void;
  incrementProjects: () => void;
  checkPassword: (password: string) => boolean;
  resetSequence: () => void;
  isReadyForPassword: boolean;
}

const REQUIRED_HOME_CLICKS = 10;
const REQUIRED_PROJECTS_CLICKS = 5;
const CLICK_TIMEOUT = 500; // Reset sequence if clicks are too slow (spam protection)

const SecretAccessContext = createContext<SecretAccessContextType | undefined>(undefined);

export const SecretAccessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SecretAccessState>(() => {
    // Check if already unlocked from localStorage
    const wasUnlocked = localStorage.getItem('portfolio-admin-unlocked') === 'true';
    return {
      homeClicks: 0,
      projectsClicks: 0,
      isUnlocked: wasUnlocked,
    };
  });

  const lastClickTime = useRef<number>(Date.now());
  const lastClickedPath = useRef<string | null>(null);

  // Persist unlock state
  useEffect(() => {
    localStorage.setItem('portfolio-admin-unlocked', state.isUnlocked.toString());
  }, [state.isUnlocked]);

  const incrementHome = useCallback(() => {
    const now = Date.now();
    const timeSinceLastClick = now - lastClickTime.current;
    lastClickTime.current = now;

    // If switching from projects to home, or clicking too fast (spam), reset
    if (lastClickedPath.current === 'projects' || timeSinceLastClick < 100) {
      setState(prev => ({ ...prev, homeClicks: 0, projectsClicks: 0 }));
      lastClickedPath.current = null;
      return;
    }

    // If click is too slow after starting sequence, reset
    if (lastClickedPath.current === 'home' && timeSinceLastClick > CLICK_TIMEOUT) {
      setState(prev => ({ ...prev, homeClicks: 1, projectsClicks: 0 }));
      lastClickedPath.current = 'home';
      return;
    }

    lastClickedPath.current = 'home';

    setState(prev => {
      if (prev.homeClicks >= REQUIRED_HOME_CLICKS) return prev;
      return { ...prev, homeClicks: prev.homeClicks + 1, projectsClicks: 0 };
    });
  }, []);

  const incrementProjects = useCallback(() => {
    const now = Date.now();
    const timeSinceLastClick = now - lastClickTime.current;
    lastClickTime.current = now;

    // If switching from home to projects before completing home clicks, reset
    if (lastClickedPath.current === 'home') {
      setState(prev => {
        if (prev.homeClicks < REQUIRED_HOME_CLICKS) {
          lastClickedPath.current = null;
          return { ...prev, homeClicks: 0, projectsClicks: 0 };
        }
        lastClickedPath.current = 'projects';
        return { ...prev, projectsClicks: prev.projectsClicks + 1 };
      });
      return;
    }

    // Clicking too fast (spam protection)
    if (timeSinceLastClick < 100) {
      setState(prev => ({ ...prev, homeClicks: 0, projectsClicks: 0 }));
      lastClickedPath.current = null;
      return;
    }

    // If click is too slow after starting projects sequence, reset
    if (lastClickedPath.current === 'projects' && timeSinceLastClick > CLICK_TIMEOUT) {
      setState(prev => ({ ...prev, homeClicks: 0, projectsClicks: 0 }));
      lastClickedPath.current = null;
      return;
    }

    lastClickedPath.current = 'projects';

    setState(prev => {
      if (prev.homeClicks < REQUIRED_HOME_CLICKS) return prev;
      if (prev.projectsClicks >= REQUIRED_PROJECTS_CLICKS) return prev;
      return { ...prev, projectsClicks: prev.projectsClicks + 1 };
    });
  }, []);

  const checkPassword = useCallback((password: string): boolean => {
    // Get the password from localStorage settings
    const savedSettings = localStorage.getItem('portfolio-site-settings');
    const adminPassword = savedSettings 
      ? JSON.parse(savedSettings).adminPassword || '!IamThuHunter!'
      : '!IamThuHunter!';
    
    if (password === adminPassword) {
      setState(prev => ({ ...prev, isUnlocked: true }));
      return true;
    }
    return false;
  }, []);

  const resetSequence = useCallback(() => {
    setState({ homeClicks: 0, projectsClicks: 0, isUnlocked: false });
    lastClickedPath.current = null;
    localStorage.removeItem('portfolio-admin-unlocked');
  }, []);

  const isReadyForPassword = state.homeClicks >= REQUIRED_HOME_CLICKS && 
                              state.projectsClicks >= REQUIRED_PROJECTS_CLICKS;

  return (
    <SecretAccessContext.Provider value={{ 
      state, 
      incrementHome, 
      incrementProjects, 
      checkPassword, 
      resetSequence,
      isReadyForPassword 
    }}>
      {children}
    </SecretAccessContext.Provider>
  );
};

export const useSecretAccess = () => {
  const context = useContext(SecretAccessContext);
  if (!context) throw new Error('useSecretAccess must be used within SecretAccessProvider');
  return context;
};
