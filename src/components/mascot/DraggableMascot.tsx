import { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import mascotImage from '@/assets/mascot-owl.png';

interface DraggableMascotProps {
  isOpen: boolean;
  onOpen: () => void;
  hasInteracted: boolean;
}

type AnimationType = 'idle' | 'blink' | 'headTilt' | 'wingFlap' | 'bounce' | 'lookAround' | 'wave';

export function DraggableMascot({ isOpen, onOpen, hasInteracted }: DraggableMascotProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [currentAnimation, setCurrentAnimation] = useState<AnimationType>('idle');
  const [isAnimating, setIsAnimating] = useState(false);
  const dragRef = useRef<HTMLButtonElement>(null);
  const dragStart = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Animation durations in ms
  const animationDurations: Record<AnimationType, number> = {
    idle: 3000,
    blink: 800,
    headTilt: 2500,
    wingFlap: 1500,
    bounce: 1200,
    lookAround: 3000,
    wave: 2000,
  };

  // Trigger a specific animation
  const playAnimation = useCallback((animation: AnimationType) => {
    if (isAnimating && animation !== 'idle') return;
    
    setIsAnimating(true);
    setCurrentAnimation(animation);

    // Clear previous timeout
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    // Return to idle after animation completes
    animationTimeoutRef.current = setTimeout(() => {
      setCurrentAnimation('idle');
      setIsAnimating(false);
    }, animationDurations[animation]);
  }, [isAnimating]);

  // Animation cycle - rotates through different animations
  useEffect(() => {
    if (isOpen || isDragging) return;

    const animations: AnimationType[] = ['blink', 'headTilt', 'wingFlap', 'lookAround', 'bounce'];
    let currentIndex = 0;

    const animationInterval = setInterval(() => {
      if (!isAnimating) {
        currentIndex = (currentIndex + 1) % animations.length;
        playAnimation(animations[currentIndex]);
      }
    }, 5000);

    return () => {
      clearInterval(animationInterval);
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [isOpen, isDragging, isAnimating, playAnimation]);

  // Show attention bubble after inactivity
  useEffect(() => {
    if (isOpen || hasInteracted) return;

    const timer = setTimeout(() => {
      setShowBubble(true);
      playAnimation('wave');
      
      setTimeout(() => {
        setShowBubble(false);
      }, 5000);
    }, 15000);

    return () => clearTimeout(timer);
  }, [isOpen, hasInteracted, playAnimation]);

  // Drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    hasMoved.current = false;
    dragStart.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  }, [position]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    hasMoved.current = false;
    const touch = e.touches[0];
    dragStart.current = {
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    };
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      hasMoved.current = true;
      const newX = e.clientX - dragStart.current.x;
      const newY = e.clientY - dragStart.current.y;
      
      // Constrain to viewport
      setPosition({
        x: Math.max(-window.innerWidth + 200, Math.min(0, newX)),
        y: Math.max(-window.innerHeight + 200, Math.min(0, newY))
      });
    };

    const handleTouchMove = (e: TouchEvent) => {
      hasMoved.current = true;
      const touch = e.touches[0];
      const newX = touch.clientX - dragStart.current.x;
      const newY = touch.clientY - dragStart.current.y;
      
      setPosition({
        x: Math.max(-window.innerWidth + 200, Math.min(0, newX)),
        y: Math.max(-window.innerHeight + 200, Math.min(0, newY))
      });
    };

    const handleEnd = () => {
      setIsDragging(false);
      // Play bounce when dropped
      if (hasMoved.current) {
        playAnimation('bounce');
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, playAnimation]);

  const handleClick = () => {
    if (!hasMoved.current) {
      playAnimation('wave');
      setTimeout(() => onOpen(), 300);
    }
  };

  // Hover interaction
  const handleMouseEnter = () => {
    if (!isDragging && !isAnimating) {
      playAnimation('headTilt');
    }
  };

  if (isOpen) return null;

  // Get animation class
  const getAnimationClass = () => {
    switch (currentAnimation) {
      case 'idle': return 'animate-mascot-idle';
      case 'blink': return 'animate-mascot-blink';
      case 'headTilt': return 'animate-mascot-head-tilt';
      case 'wingFlap': return 'animate-mascot-wing-flap';
      case 'bounce': return 'animate-mascot-bounce';
      case 'lookAround': return 'animate-mascot-look-around';
      case 'wave': return 'animate-mascot-wave';
      default: return '';
    }
  };

  return (
    <div 
      className="fixed bottom-6 right-6 z-50"
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`
      }}
    >
      {/* Speech Bubble */}
      {showBubble && (
        <div className="absolute bottom-36 right-0 animate-fade-in">
          <div className="bg-card text-card-foreground px-4 py-3 rounded-xl shadow-elevated max-w-[220px] relative border border-border">
            <p className="text-sm font-medium">Tem alguma dúvida sobre seus direitos? Me pergunte! 💬</p>
            <div className="absolute -bottom-2 right-6 w-4 h-4 bg-card border-r border-b border-border transform rotate-45" />
          </div>
        </div>
      )}

      {/* Mascot Button */}
      <button
        ref={dragRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        className={cn(
          "relative w-32 h-36 transition-all duration-200 group cursor-grab active:cursor-grabbing",
          isDragging && "scale-110",
          !isDragging && "hover:scale-105"
        )}
        aria-label="Abrir chat do assistente"
        id="chat-avatar"
      >
        {/* Glow Effect */}
        <div className={cn(
          "absolute inset-0 rounded-full blur-xl transition-opacity duration-500",
          "bg-gradient-to-br from-primary/40 via-secondary/30 to-primary/40",
          isDragging ? "opacity-80" : "opacity-40 group-hover:opacity-60"
        )} />

        {/* Mascot Container with Color Overlay */}
        <div className={cn(
          "relative w-full h-full transition-all duration-300",
          getAnimationClass()
        )}>
          {/* Color filter overlay for platform colors */}
          <div className="relative w-full h-full">
            <img 
              src={mascotImage} 
              alt="Assistente CLT - Coruja" 
              className={cn(
                "w-full h-full object-contain drop-shadow-lg",
                "filter hue-rotate-[330deg] saturate-[1.3] brightness-[1.05]"
              )}
              draggable={false}
              style={{
                filter: 'hue-rotate(330deg) saturate(1.3) brightness(1.05) drop-shadow(0 4px 12px hsl(153 60% 28% / 0.4))'
              }}
            />
          </div>
          
          {/* Animated Eyes Overlay */}
          {currentAnimation === 'blink' && (
            <div className="absolute top-[26%] left-1/2 -translate-x-1/2 w-[55%] flex justify-center gap-3 pointer-events-none animate-eyes-blink">
              <div className="w-5 h-2 bg-primary/90 rounded-full" />
              <div className="w-5 h-2 bg-primary/90 rounded-full" />
            </div>
          )}
        </div>

        {/* Online indicator with platform color */}
        <span className={cn(
          "absolute top-2 right-2 w-4 h-4 rounded-full border-2 border-background",
          "bg-gradient-to-br from-secondary to-secondary/80",
          "animate-pulse shadow-lg"
        )} />
        
        {/* Drag hint */}
        <span className={cn(
          "absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg whitespace-nowrap",
          "bg-popover text-popover-foreground text-xs font-medium border border-border shadow-md",
          "opacity-0 transition-all duration-200 scale-95",
          "group-hover:opacity-100 group-hover:scale-100"
        )}>
          {isDragging ? '🦉 Me arraste!' : '✨ Assistente CLT'}
        </span>

        {/* Decorative particles around mascot */}
        <div className="absolute inset-0 pointer-events-none">
          <div className={cn(
            "absolute top-0 left-2 w-2 h-2 rounded-full bg-secondary/60",
            "animate-pulse delay-100"
          )} />
          <div className={cn(
            "absolute bottom-4 right-0 w-1.5 h-1.5 rounded-full bg-primary/60",
            "animate-pulse delay-300"
          )} />
          <div className={cn(
            "absolute top-1/2 -left-1 w-1 h-1 rounded-full bg-secondary/50",
            "animate-pulse delay-500"
          )} />
        </div>
      </button>
    </div>
  );
}
