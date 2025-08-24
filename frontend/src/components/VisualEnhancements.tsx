import React from 'react';

export const GlassmorphismCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  intensity?: 'light' | 'medium' | 'strong';
}> = ({ children, className = '', intensity = 'medium' }) => {
  const intensityClasses = {
    light: 'bg-white/5 backdrop-blur-sm border-white/10',
    medium: 'bg-white/10 backdrop-blur-md border-white/20',
    strong: 'bg-white/20 backdrop-blur-lg border-white/30'
  };

  return (
    <div className={`${intensityClasses[intensity]} rounded-3xl border p-6 shadow-xl ${className}`}>
      {children}
    </div>
  );
};

export const NeonGlow: React.FC<{
  children: React.ReactNode;
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'error';
  intensity?: 'low' | 'medium' | 'high';
  className?: string;
}> = ({ children, color = 'primary', intensity = 'medium', className = '' }) => {
  const colorMap = {
    primary: 'shadow-primary-500',
    accent: 'shadow-accent-500', 
    success: 'shadow-green-500',
    warning: 'shadow-yellow-500',
    error: 'shadow-red-500'
  };

  const intensityMap = {
    low: '10',
    medium: '20', 
    high: '30'
  };

  return (
    <div className={`${colorMap[color]}/${intensityMap[intensity]} ${className}`} style={{
      filter: `drop-shadow(0 0 ${intensityMap[intensity]}px rgba(var(--${color}-rgb), 0.6))`
    }}>
      {children}
    </div>
  );
};

export const AnimatedGradient: React.FC<{
  children: React.ReactNode;
  className?: string;
  speed?: 'slow' | 'medium' | 'fast';
}> = ({ children, className = '', speed = 'medium' }) => {
  const speedClasses = {
    slow: 'animate-gradient-slow',
    medium: 'animate-gradient',
    fast: 'animate-gradient-fast'
  };

  return (
    <div className={`bg-gradient-to-br from-primary-400 via-accent-400 to-primary-600 bg-size-200 ${speedClasses[speed]} ${className}`}>
      {children}
    </div>
  );
};

export const ModernCard: React.FC<{
  children: React.ReactNode;
  variant?: 'glass' | 'solid' | 'gradient' | 'neon';
  className?: string;
  hover?: boolean;
}> = ({ children, variant = 'glass', className = '', hover = true }) => {
  const baseClasses = 'rounded-3xl p-6 transition-all duration-500 ease-out';
  
  const variantClasses = {
    glass: 'bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl',
    solid: 'bg-white shadow-2xl border border-neutral-200',
    gradient: 'bg-gradient-to-br from-primary-50 to-accent-50 shadow-xl border border-primary-200',
    neon: 'bg-black/80 border-2 border-neon-purple shadow-neon text-white'
  };

  const hoverClasses = hover ? 'hover:scale-[1.02] hover:-translate-y-1 hover:shadow-2xl' : '';

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${hoverClasses} ${className}`}>
      {children}
    </div>
  );
};

export const InteractiveBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Animated mesh gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-accent-50 to-primary-100 animate-gradient-slow" />
      
      {/* Floating geometric shapes */}
      <div className="absolute top-20 left-20 w-40 h-40 bg-gradient-to-r from-primary-300/20 to-accent-300/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-32 right-32 w-56 h-56 bg-gradient-to-r from-accent-300/15 to-primary-300/15 rounded-full blur-3xl animate-float-delayed" />
      <div className="absolute top-1/2 left-1/3 w-32 h-32 bg-gradient-to-r from-neon-purple/10 to-neon-cyan/10 rounded-full blur-2xl animate-float-slow" />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: `
          linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
        `,
        backgroundSize: '50px 50px'
      }} />
    </div>
  );
};

export const ParticleSystem: React.FC<{ count?: number }> = ({ count = 20 }) => {
  const particles = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className="absolute w-1 h-1 bg-primary-400/30 rounded-full animate-float"
      style={{
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 8}s`,
        animationDuration: `${8 + Math.random() * 4}s`
      }}
    />
  ));

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      {particles}
    </div>
  );
};

export const ModernButton: React.FC<{
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'glass' | 'neon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  onClick, 
  disabled = false 
}) => {
  const baseClasses = 'font-semibold rounded-2xl transition-all duration-300 ease-out transform relative overflow-hidden group focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };

  const variantClasses = {
    primary: 'bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:from-primary-600 hover:to-accent-600 focus:ring-primary-400 shadow-lg hover:shadow-xl hover:shadow-primary-500/25',
    secondary: 'bg-white/20 backdrop-blur-sm text-neutral-800 border border-white/30 hover:bg-white/30 focus:ring-accent-400',
    glass: 'bg-white/10 backdrop-blur-md text-neutral-800 border border-white/20 hover:bg-white/20 focus:ring-primary-400',
    neon: 'bg-black text-neon-green border-2 border-neon-green hover:bg-neon-green hover:text-black focus:ring-neon-green shadow-neon'
  };

  const hoverClasses = !disabled ? 'hover:scale-105 hover:-translate-y-0.5 active:scale-95' : '';

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${hoverClasses} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="relative z-10">{children}</span>
      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
    </button>
  );
};

export const StatusIndicator: React.FC<{
  status: 'online' | 'offline' | 'busy' | 'away';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}> = ({ status, size = 'md', animated = true }) => {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3', 
    lg: 'w-4 h-4'
  };

  const statusClasses = {
    online: 'bg-green-500',
    offline: 'bg-neutral-400',
    busy: 'bg-red-500',
    away: 'bg-yellow-500'
  };

  const animationClass = animated ? 'animate-pulse' : '';

  return (
    <div className={`${sizeClasses[size]} ${statusClasses[status]} ${animationClass} rounded-full`} />
  );
};

export const ProgressRing: React.FC<{
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}> = ({ progress, size = 60, strokeWidth = 4, color = '#ec4899' }) => {
  const center = size / 2;
  const radius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-neutral-200"
        />
        {/* Progress circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-semibold">{Math.round(progress)}%</span>
      </div>
    </div>
  );
};

// Add additional CSS for new animations
const style = document.createElement('style');
style.textContent = `
  .bg-size-200 {
    background-size: 200% 200%;
  }
  
  .animate-gradient {
    animation: gradient 8s ease infinite;
  }
  
  .animate-gradient-slow {
    animation: gradient 15s ease infinite;
  }
  
  .animate-gradient-fast {
    animation: gradient 4s ease infinite;
  }
  
  .animate-float-delayed {
    animation: float 6s ease-in-out infinite;
    animation-delay: 2s;
  }
  
  .animate-float-slow {
    animation: float 8s ease-in-out infinite;
  }
`;
document.head.appendChild(style);
