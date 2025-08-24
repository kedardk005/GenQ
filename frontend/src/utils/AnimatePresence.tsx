import React, { useState, useEffect, useRef } from 'react';

interface AnimatePresenceProps {
  children: React.ReactNode;
  mode?: 'wait' | 'sync';
  className?: string;
}

export const AnimatePresence: React.FC<AnimatePresenceProps> = ({ 
  children, 
  mode = 'sync',
  className = ''
}) => {
  const [currentChildren, setCurrentChildren] = useState(children);
  const [isExiting, setIsExiting] = useState(false);
  const previousChildren = useRef(children);

  useEffect(() => {
    if (children !== previousChildren.current) {
      if (mode === 'wait') {
        setIsExiting(true);
        // Wait for exit animation before showing new content
        const timer = setTimeout(() => {
          setCurrentChildren(children);
          setIsExiting(false);
          previousChildren.current = children;
        }, 300); // Adjust timing based on your transition duration
        
        return () => clearTimeout(timer);
      } else {
        setCurrentChildren(children);
        previousChildren.current = children;
      }
    }
  }, [children, mode]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div className={`transition-opacity duration-300 ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}>
        {currentChildren}
      </div>
    </div>
  );
};

export default AnimatePresence;
