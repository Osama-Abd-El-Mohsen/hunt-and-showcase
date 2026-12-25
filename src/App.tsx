import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SecretAccessProvider } from "@/contexts/SecretAccessContext";
import { ProjectsProvider } from "@/contexts/ProjectsContext";
import { SiteSettingsProvider } from "@/contexts/SiteSettingsContext";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Projects from "@/pages/Projects";
import ProjectDetail from "@/pages/ProjectDetail";
import Skills from "@/pages/Skills";
import Contact from "@/pages/Contact";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/NotFound";
import { useEffect, useState } from "react";

const queryClient = new QueryClient();

// Component to handle 404 redirects
const RedirectHandler = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect');
    
    if (redirect) {
      const safeRedirect = sanitizeInternalRedirect(redirect);

      if (!safeRedirect) {
        return;
      }

      window.history.replaceState({}, document.title, safeRedirect);
      navigate(safeRedirect, { replace: true });
    }
  }, [navigate]);
  
  return <>{children}</>;
};

const sanitizeInternalRedirect = (redirect: string) => {
  const trimmed = redirect.trim();

  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return null;
  }

  try {
    const url = new URL(trimmed, window.location.origin);

    if (url.origin !== window.location.origin) {
      return null;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
};

const ScrollProgressBar = ({ direction }: { direction: 'ltr' | 'rtl' }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setProgress(Math.min((scrollTop / maxScroll) * 100, 100));
      frame = 0;
    };

    const handleScroll = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);

      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-[70] h-1 bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-primary via-accent to-primary shadow-[0_0_24px_hsl(var(--primary)/0.45)] transition-transform duration-150 ease-out"
        style={{
          transform: `scaleX(${progress / 100})`,
          transformOrigin: direction === 'rtl' ? 'right' : 'left',
        }}
      />
    </div>
  );
};

const AppFrame = () => {
  const location = useLocation();
  const { language } = useLanguage();
  const direction = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <div dir={direction} lang={language} className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <ScrollProgressBar direction={direction} />
      <Navbar />
      <main className="min-h-screen">
        <div>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <LanguageProvider>
        <SecretAccessProvider>
          <SiteSettingsProvider>
            <ProjectsProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter basename="/hunt-and-showcase" future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                  <RedirectHandler>
                    <AppFrame />
                  </RedirectHandler>
                </BrowserRouter>
              </TooltipProvider>
            </ProjectsProvider>
          </SiteSettingsProvider>
        </SecretAccessProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
