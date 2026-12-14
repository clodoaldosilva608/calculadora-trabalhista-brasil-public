import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ChatAvatarProps {
  isOpen: boolean;
  onOpen: () => void;
  hasInteracted: boolean;
}

export function ChatAvatar({ isOpen, onOpen, hasInteracted }: ChatAvatarProps) {
  const [showBubble, setShowBubble] = useState(false);
  const [isWaving, setIsWaving] = useState(false);

  // Show attention animation after 15 seconds of inactivity
  useEffect(() => {
    if (isOpen || hasInteracted) return;

    const timer = setTimeout(() => {
      setIsWaving(true);
      setShowBubble(true);
      
      // Hide bubble after 5 seconds
      setTimeout(() => {
        setShowBubble(false);
        setIsWaving(false);
      }, 5000);
    }, 15000);

    return () => clearTimeout(timer);
  }, [isOpen, hasInteracted]);

  if (isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Speech Bubble */}
      {showBubble && (
        <div className="absolute bottom-28 right-0 animate-fade-in">
          <div className="bg-card text-card-foreground px-4 py-3 rounded-xl shadow-elevated max-w-[200px] relative border border-border">
            <p className="text-sm font-medium">Tem alguma dúvida? Me pergunte! 💬</p>
            {/* Bubble arrow */}
            <div className="absolute -bottom-2 right-6 w-4 h-4 bg-card border-r border-b border-border transform rotate-45" />
          </div>
        </div>
      )}

      {/* Owl Character Button */}
      <button
        id="chat-avatar"
        onClick={onOpen}
        className={cn(
          "relative w-20 h-24 transition-all duration-300 hover:scale-105 group",
          isWaving && "animate-owl-wave"
        )}
        aria-label="Abrir chat do assistente"
      >
        {/* Full Body Owl Character */}
        <svg viewBox="0 0 80 96" className="w-full h-full drop-shadow-lg">
          {/* Legs */}
          <g className="owl-legs">
            <rect x="28" y="82" width="6" height="10" rx="2" className="fill-amber-600" />
            <rect x="46" y="82" width="6" height="10" rx="2" className="fill-amber-600" />
            {/* Feet */}
            <ellipse cx="31" cy="93" rx="5" ry="3" className="fill-amber-500" />
            <ellipse cx="49" cy="93" rx="5" ry="3" className="fill-amber-500" />
          </g>

          {/* Body with Suit */}
          <g className="owl-body">
            {/* Suit Body */}
            <path 
              d="M20 50 C20 40 25 35 40 35 C55 35 60 40 60 50 L60 82 C60 85 55 88 40 88 C25 88 20 85 20 82 Z" 
              className="fill-slate-800 dark:fill-slate-700"
            />
            {/* Suit Lapels */}
            <path d="M40 45 L32 55 L32 75 L40 88" className="fill-slate-700 dark:fill-slate-600" />
            <path d="M40 45 L48 55 L48 75 L40 88" className="fill-slate-700 dark:fill-slate-600" />
            {/* White Shirt */}
            <path d="M35 45 L40 88 L45 45" className="fill-white dark:fill-gray-100" />
            {/* Tie */}
            <path d="M38 48 L40 50 L42 48 L42 52 L40 75 L38 52 Z" className="fill-primary" />
            {/* Tie Knot */}
            <rect x="38" y="46" width="4" height="4" rx="1" className="fill-primary" />
          </g>

          {/* Arms */}
          <g className={cn("owl-arms origin-center", isWaving && "animate-wave-arm")}>
            {/* Left Arm */}
            <path 
              d="M20 52 C12 55 8 65 10 72 C12 76 16 78 20 76 L22 65" 
              className="fill-slate-800 dark:fill-slate-700"
            />
            {/* Left Hand */}
            <circle cx="11" cy="74" r="4" className="fill-amber-200" />
          </g>
          
          {/* Right Arm (waving) */}
          <g className={cn("owl-right-arm", isWaving && "animate-wave-hand")} style={{ transformOrigin: '60px 52px' }}>
            <path 
              d="M60 52 C68 55 72 65 70 72 C68 76 64 78 60 76 L58 65" 
              className="fill-slate-800 dark:fill-slate-700"
            />
            {/* Right Hand */}
            <circle cx="69" cy="74" r="4" className="fill-amber-200" />
          </g>

          {/* Head */}
          <g className="owl-head">
            {/* Head Base */}
            <ellipse cx="40" cy="22" rx="22" ry="20" className="fill-amber-700 dark:fill-amber-600" />
            
            {/* Ear Tufts */}
            <path d="M22 8 C20 2 24 0 26 4 C28 8 26 12 24 12" className="fill-amber-800 dark:fill-amber-700" />
            <path d="M58 8 C60 2 56 0 54 4 C52 8 54 12 56 12" className="fill-amber-800 dark:fill-amber-700" />
            
            {/* Face Disc */}
            <ellipse cx="40" cy="24" rx="16" ry="14" className="fill-amber-100 dark:fill-amber-200" />
            
            {/* Eye Circles */}
            <circle cx="33" cy="20" r="8" className="fill-white" />
            <circle cx="47" cy="20" r="8" className="fill-white" />
            
            {/* Pupils */}
            <circle cx="33" cy="20" r="4" className="fill-amber-900 animate-pulse-slow" />
            <circle cx="47" cy="20" r="4" className="fill-amber-900 animate-pulse-slow" style={{ animationDelay: '0.5s' }} />
            
            {/* Eye Shine */}
            <circle cx="31" cy="18" r="1.5" className="fill-white" />
            <circle cx="45" cy="18" r="1.5" className="fill-white" />
            
            {/* Beak */}
            <path d="M37 26 L40 32 L43 26 Z" className="fill-amber-500" />
            
            {/* Eyebrows (for expression) */}
            <path d="M26 14 Q33 12 38 15" className="stroke-amber-800 stroke-[1.5] fill-none" />
            <path d="M54 14 Q47 12 42 15" className="stroke-amber-800 stroke-[1.5] fill-none" />
          </g>
        </svg>

        {/* Online indicator */}
        <span className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full border-2 border-background animate-pulse" />
        
        {/* Hover tooltip */}
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-border">
          Assistente CLT
        </span>
      </button>
    </div>
  );
}
