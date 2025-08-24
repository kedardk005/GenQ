import React, { useEffect, useState } from 'react';
import { useParallax } from '../hooks/useScrollAnimation';

export const ScrollProgressBar: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.pageYOffset;
      const progress = (currentScroll / totalScrollHeight) * 100;
      setScrollProgress(Math.min(progress, 100));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-1 bg-white/20 z-50">
      <div 
        className="h-full bg-gradient-to-r from-primary-500 via-accent-500 to-primary-600 transition-all duration-300 ease-out shadow-lg shadow-primary-500/30"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  );
};

export const ParallaxContainer: React.FC<{
  children: React.ReactNode;
  speed?: number;
  className?: string;
}> = ({ children, speed = 0.5, className = '' }) => {
  const { ref, offset } = useParallax(speed);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: `translateY(${offset}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const ScrollTriggerSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  triggerOnce?: boolean;
}> = ({ children, className = '', triggerOnce = true }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && (!triggerOnce || !hasTriggered)) {
          setIsVisible(true);
          if (triggerOnce) {
            setHasTriggered(true);
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      }
    );

    const element = document.getElementById('scroll-trigger');
    if (element) {
      observer.observe(element);
    }

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [triggerOnce, hasTriggered]);

  return (
    <div
      id="scroll-trigger"
      className={`transition-all duration-1000 ease-out transform ${
        isVisible 
          ? 'opacity-100 translate-y-0 scale-100' 
          : 'opacity-0 translate-y-12 scale-95'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const SmoothScrollWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    let rafId: number;
    let currentScroll = window.pageYOffset;
    let targetScroll = currentScroll;

    const smoothScroll = () => {
      targetScroll = window.pageYOffset;
      currentScroll += (targetScroll - currentScroll) * 0.1;
      
      if (Math.abs(targetScroll - currentScroll) > 0.1) {
        rafId = requestAnimationFrame(smoothScroll);
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(smoothScroll);
      }
    };

    // Only enable smooth scroll on desktop
    if (window.innerWidth > 768) {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return <>{children}</>;
};

export const ScrollBasedReveal: React.FC<{
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
}> = ({ children, direction = 'up', delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );

    const element = document.getElementById(`scroll-reveal-${direction}-${delay}`);
    if (element) {
      observer.observe(element);
    }

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [direction, delay]);

  const getTransform = () => {
    if (isVisible) return 'translate3d(0, 0, 0) scale(1)';
    
    switch (direction) {
      case 'up':
        return 'translate3d(0, 40px, 0) scale(0.95)';
      case 'down':
        return 'translate3d(0, -40px, 0) scale(0.95)';
      case 'left':
        return 'translate3d(40px, 0, 0) scale(0.95)';
      case 'right':
        return 'translate3d(-40px, 0, 0) scale(0.95)';
      default:
        return 'translate3d(0, 40px, 0) scale(0.95)';
    }
  };

  return (
    <div
      id={`scroll-reveal-${direction}-${delay}`}
      className={`transition-all duration-800 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        transform: getTransform(),
        willChange: 'transform, opacity'
      }}
    >
      {children}
    </div>
  );
};

export const FloatingScrollElements: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.pageYOffset);
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Floating elements that move with scroll */}
      <div 
        className="absolute w-32 h-32 bg-gradient-to-r from-primary-400/10 to-accent-400/10 rounded-full blur-3xl"
        style={{
          top: `${20 + scrollY * 0.1}%`,
          left: `${10 + scrollY * 0.05}%`,
          transform: `rotate(${scrollY * 0.1}deg)`
        }}
      />
      <div 
        className="absolute w-24 h-24 bg-gradient-to-r from-accent-400/15 to-primary-400/15 rounded-full blur-2xl"
        style={{
          bottom: `${30 + scrollY * 0.08}%`,
          right: `${15 + scrollY * 0.03}%`,
          transform: `rotate(${-scrollY * 0.15}deg)`
        }}
      />
      <div 
        className="absolute w-40 h-40 bg-gradient-to-r from-neon-purple/5 to-neon-cyan/5 rounded-full blur-3xl"
        style={{
          top: `${50 + scrollY * 0.12}%`,
          right: `${25 + scrollY * 0.07}%`,
          transform: `rotate(${scrollY * 0.08}deg) scale(${1 + scrollY * 0.0005})`
        }}
      />
    </div>
  );
};

export const MagneticButton: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = (e.clientX - centerX) * 0.3;
    const deltaY = (e.clientY - centerY) * 0.3;
    
    setPosition({ x: deltaX, y: deltaY });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  return (
    <button
      className={`transition-all duration-300 ease-out transform ${className}`}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${isHovered ? 1.05 : 1})`
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onClick={onClick}
    >
      {children}
    </button>
  );
};
