import React from 'react';

export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className={`${sizeClasses[size]} border-primary-200 border-t-primary-600 rounded-full loading-spinner`} />
  );
};

export const LoadingDots: React.FC = () => (
  <div className="loading-dots">
    <span></span>
    <span></span>
    <span></span>
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="card animate-pulse">
    <div className="aspect-square skeleton rounded-2xl mb-4"></div>
    <div className="space-y-3">
      <div className="h-4 skeleton rounded w-3/4"></div>
      <div className="h-3 skeleton rounded w-1/2"></div>
      <div className="h-3 skeleton rounded w-1/4"></div>
    </div>
  </div>
);

export const SkeletonText: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className={`h-4 skeleton rounded ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
);

export const PageLoadAnimation: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="animate-fade-in">
    {children}
  </div>
);

export const FloatingElements: React.FC = () => (
  <>
    {/* Decorative floating elements */}
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-primary-400/20 to-accent-400/20 rounded-full blur-3xl floating" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-accent-400/20 to-primary-400/20 rounded-full blur-3xl floating-delayed" />
      <div className="absolute top-1/2 left-1/2 w-20 h-20 bg-gradient-to-r from-neon-purple/30 to-neon-cyan/30 rounded-full blur-2xl floating-slow" />
      <div className="absolute top-1/3 right-1/4 w-24 h-24 bg-gradient-to-r from-primary-300/25 to-accent-300/25 rounded-full blur-2xl floating" style={{animationDelay: '3s'}} />
      <div className="absolute bottom-1/3 left-1/4 w-28 h-28 bg-gradient-to-r from-accent-300/25 to-primary-300/25 rounded-full blur-2xl floating-delayed" />
    </div>
  </>
);

export const GlowingOrb: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`absolute rounded-full bg-gradient-to-r from-primary-500 to-accent-500 opacity-20 blur-xl animate-pulse ${className}`} />
);

export const ShimmerEffect: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative overflow-hidden">
    {children}
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
  </div>
);

export const RippleEffect: React.FC<{ isActive: boolean; onComplete?: () => void }> = ({ 
  isActive, 
  onComplete 
}) => {
  React.useEffect(() => {
    if (isActive && onComplete) {
      const timer = setTimeout(onComplete, 600);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  if (!isActive) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0 bg-primary-500/20 rounded-full animate-ping" />
      <div className="absolute inset-0 bg-primary-500/10 rounded-full animate-ping" style={{ animationDelay: '0.1s' }} />
    </div>
  );
};

export const PulsingGradient: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative">
    <div className="absolute inset-0 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 opacity-20 rounded-2xl animate-pulse" />
    <div className="relative z-10">
      {children}
    </div>
  </div>
);

export const MorphingShape: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`absolute bg-gradient-to-br from-primary-400 to-accent-400 opacity-10 ${className}`} 
       style={{
         borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
         animation: 'morphing 20s ease-in-out infinite'
       }} />
);

// Add morphing keyframes to your CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes morphing {
    0% {
      border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
      transform: rotate(0deg) scale(1);
    }
    25% {
      border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%;
      transform: rotate(90deg) scale(1.1);
    }
    50% {
      border-radius: 50% 60% 30% 60% / 60% 40% 60% 40%;
      transform: rotate(180deg) scale(0.9);
    }
    75% {
      border-radius: 60% 40% 60% 40% / 30% 60% 70% 40%;
      transform: rotate(270deg) scale(1.05);
    }
    100% {
      border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
      transform: rotate(360deg) scale(1);
    }
  }
  
  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
  
  .animate-shimmer {
    animation: shimmer 2s infinite;
  }
  
  .animate-fade-in {
    animation: fadeIn 0.8s ease-out;
  }
`;
document.head.appendChild(style);
