import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LoadingSpinner, LoadingDots } from './LoadingAnimations';

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Reset states on route change
    setIsLoading(true);
    setIsVisible(false);

    // Simulate loading time for smooth transition
    const loadingTimer = setTimeout(() => {
      setIsLoading(false);
      // Small delay before showing content for smooth transition
      setTimeout(() => setIsVisible(true), 100);
    }, 800);

    return () => clearTimeout(loadingTimer);
  }, [location.pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-primary-400 to-accent-400 rounded-full blur-3xl opacity-30 floating" />
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-accent-400 to-primary-400 rounded-full blur-3xl opacity-30 floating" style={{animationDelay: '1s'}} />
          <div className="absolute top-1/2 left-1/2 w-20 h-20 bg-gradient-to-r from-neon-purple to-neon-cyan rounded-full blur-2xl opacity-40 floating" style={{animationDelay: '2s'}} />
        </div>
        
        {/* Loading content */}
        <div className="text-center z-10">
          <div className="mb-8">
            <h1 className="genq-logo text-6xl mb-4 animate-pulse">GenQ</h1>
            <p className="text-lg font-semibold text-neutral-600 animate-bounce">Loading your experience...</p>
          </div>
          
          <div className="flex flex-col items-center gap-6">
            <LoadingSpinner size="lg" />
            <LoadingDots />
          </div>
          
          {/* Progress bar */}
          <div className="w-64 h-2 bg-white/20 rounded-full mt-8 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full animate-pulse" 
                 style={{
                   width: '100%',
                   animation: 'loadingProgress 0.8s ease-out forwards'
                 }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`transition-all duration-1000 ease-out ${
      isVisible 
        ? 'opacity-100 translate-y-0 scale-100' 
        : 'opacity-0 translate-y-4 scale-95'
    }`}>
      {children}
    </div>
  );
};

export const SlideTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className={`transition-all duration-700 ease-out transform ${
      isVisible 
        ? 'opacity-100 translate-x-0' 
        : 'opacity-0 translate-x-8'
    }`}>
      {children}
    </div>
  );
};

export const FadeTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className={`transition-opacity duration-500 ease-out ${
      isVisible ? 'opacity-100' : 'opacity-0'
    }`}>
      {children}
    </div>
  );
};

// Add CSS for the loading progress animation
const style = document.createElement('style');
style.textContent = `
  @keyframes loadingProgress {
    0% {
      width: 0%;
    }
    100% {
      width: 100%;
    }
  }
`;
document.head.appendChild(style);
