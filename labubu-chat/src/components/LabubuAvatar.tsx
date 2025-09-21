'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { AudioAnalysis } from '@/lib/voice';

interface LabubuAvatarProps {
  isSpeaking: boolean;
  mouthState: 'closed' | 'small-open' | 'wide-open';
  className?: string;
}

export default function LabubuAvatar({ 
  isSpeaking, 
  mouthState, 
  className = '' 
}: LabubuAvatarProps) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [isDancing, setIsDancing] = useState(false);
  const [mood, setMood] = useState<'happy' | 'excited' | 'thinking' | 'sleepy'>('happy');

  // Random blinking animation
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      if (!isSpeaking) {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
      }
    }, Math.random() * 3000 + 2000); // Random interval between 2-5 seconds

    return () => clearInterval(blinkInterval);
  }, [isSpeaking]);

  // Random dancing animation
  useEffect(() => {
    const danceInterval = setInterval(() => {
      if (!isSpeaking) {
        setIsDancing(true);
        setTimeout(() => setIsDancing(false), 2000);
      }
    }, Math.random() * 8000 + 5000); // Random dance every 5-13 seconds

    return () => clearInterval(danceInterval);
  }, [isSpeaking]);

  // Mood changes based on speaking
  useEffect(() => {
    if (isSpeaking) {
      setMood('excited');
    } else {
      const moods: Array<'happy' | 'excited' | 'thinking' | 'sleepy'> = ['happy', 'thinking', 'sleepy'];
      setMood(moods[Math.floor(Math.random() * moods.length)]);
    }
  }, [isSpeaking]);

  // Simple SVG Labubu character with enhanced animations
  const renderLabubu = () => (
    <svg
      width="200"
      height="200"
      viewBox="0 0 200 200"
      className="w-full h-full"
    >
      {/* Body with enhanced bouncing */}
      <motion.ellipse
        cx="100"
        cy="140"
        rx="60"
        ry="40"
        fill="#FF6B9D"
        animate={{
          scale: isSpeaking ? [1, 1.08, 1] : isDancing ? [1, 1.05, 0.95, 1.05, 1] : 1,
          y: isDancing ? [0, -8, 0, -5, 0] : 0,
        }}
        transition={{
          duration: isSpeaking ? 0.4 : isDancing ? 0.8 : 0.5,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      />
      
      {/* Head with enhanced bouncing */}
      <motion.circle
        cx="100"
        cy="80"
        r="50"
        fill="#FF6B9D"
        animate={{
          scale: isSpeaking ? [1, 1.03, 1] : isDancing ? [1, 1.02, 0.98, 1.02, 1] : 1,
          y: isDancing ? [0, -5, 0, -3, 0] : 0,
          rotate: isDancing ? [0, 5, -5, 3, 0] : 0,
        }}
        transition={{
          duration: isSpeaking ? 0.3 : isDancing ? 0.6 : 0.5,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      />
      
      {/* Eyes with enhanced expressions */}
      <motion.circle
        cx="85"
        cy="70"
        r="8"
        fill="white"
        animate={{
          scaleY: isBlinking ? 0.1 : mood === 'sleepy' ? 0.7 : mood === 'excited' ? 1.2 : 1,
          scaleX: mood === 'excited' ? 1.1 : 1,
        }}
        transition={{
          duration: 0.15,
        }}
      />
      <motion.circle
        cx="115"
        cy="70"
        r="8"
        fill="white"
        animate={{
          scaleY: isBlinking ? 0.1 : mood === 'sleepy' ? 0.7 : mood === 'excited' ? 1.2 : 1,
          scaleX: mood === 'excited' ? 1.1 : 1,
        }}
        transition={{
          duration: 0.15,
        }}
      />
      
      {/* Pupils with enhanced movement */}
      <motion.circle 
        cx="85" 
        cy="70" 
        r="4" 
        fill="black"
        animate={{
          x: mood === 'excited' ? [0, 2, -2, 0] : 0,
          y: mood === 'sleepy' ? 1 : 0,
        }}
        transition={{
          duration: 0.5,
          repeat: mood === 'excited' ? Infinity : 0,
        }}
      />
      <motion.circle 
        cx="115" 
        cy="70" 
        r="4" 
        fill="black"
        animate={{
          x: mood === 'excited' ? [0, -2, 2, 0] : 0,
          y: mood === 'sleepy' ? 1 : 0,
        }}
        transition={{
          duration: 0.5,
          repeat: mood === 'excited' ? Infinity : 0,
        }}
      />
      
      {/* Mouth with enhanced expressions */}
      <motion.ellipse
        cx="100"
        cy="90"
        rx={mouthState === 'wide-open' ? 15 : mouthState === 'small-open' ? 8 : 0}
        ry={mouthState === 'wide-open' ? 12 : mouthState === 'small-open' ? 6 : 0}
        fill="black"
        animate={{
          scaleY: mouthState === 'closed' ? 0 : 1,
          scaleX: mood === 'excited' ? 1.2 : 1,
        }}
        transition={{
          duration: 0.1,
        }}
      />
      
      {/* Ears with enhanced wiggling */}
      <motion.ellipse
        cx="70"
        cy="50"
        rx="12"
        ry="20"
        fill="#FF6B9D"
        animate={{
          rotate: isSpeaking ? [0, -8, 8, 0] : isDancing ? [0, -10, 10, -5, 0] : 0,
          scale: isDancing ? [1, 1.1, 0.9, 1.05, 1] : 1,
        }}
        transition={{
          duration: isSpeaking ? 0.3 : isDancing ? 0.4 : 0.5,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      />
      <motion.ellipse
        cx="130"
        cy="50"
        rx="12"
        ry="20"
        fill="#FF6B9D"
        animate={{
          rotate: isSpeaking ? [0, 8, -8, 0] : isDancing ? [0, 10, -10, 5, 0] : 0,
          scale: isDancing ? [1, 1.1, 0.9, 1.05, 1] : 1,
        }}
        transition={{
          duration: isSpeaking ? 0.3 : isDancing ? 0.4 : 0.5,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      />
      
      {/* Inner ears */}
      <ellipse cx="70" cy="50" rx="6" ry="10" fill="#FFB3D1" />
      <ellipse cx="130" cy="50" rx="6" ry="10" fill="#FFB3D1" />
      
      {/* Arms with enhanced dancing */}
      <motion.ellipse
        cx="50"
        cy="120"
        rx="15"
        ry="25"
        fill="#FF6B9D"
        animate={{
          rotate: isSpeaking ? [0, 15, -15, 0] : isDancing ? [0, 25, -25, 15, 0] : 0,
          scale: isDancing ? [1, 1.2, 0.8, 1.1, 1] : 1,
        }}
        transition={{
          duration: isSpeaking ? 0.4 : isDancing ? 0.3 : 0.6,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      />
      <motion.ellipse
        cx="150"
        cy="120"
        rx="15"
        ry="25"
        fill="#FF6B9D"
        animate={{
          rotate: isSpeaking ? [0, -15, 15, 0] : isDancing ? [0, -25, 25, -15, 0] : 0,
          scale: isDancing ? [1, 1.2, 0.8, 1.1, 1] : 1,
        }}
        transition={{
          duration: isSpeaking ? 0.4 : isDancing ? 0.3 : 0.6,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      />
      
      {/* Fun accessories that appear when dancing */}
      {isDancing && (
        <>
          {/* Sparkles */}
          <motion.circle
            cx="40"
            cy="40"
            r="3"
            fill="#FFD700"
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: 0,
            }}
          />
          <motion.circle
            cx="160"
            cy="60"
            r="2"
            fill="#FFD700"
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: 0.3,
            }}
          />
          <motion.circle
            cx="30"
            cy="80"
            r="2.5"
            fill="#FFD700"
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: 0.6,
            }}
          />
        </>
      )}
    </svg>
  );

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <motion.div
        className="relative"
        animate={{
          y: isSpeaking ? [0, -8, 0] : isDancing ? [0, -12, 0, -8, 0] : 0,
          rotate: isDancing ? [0, 2, -2, 1, 0] : 0,
        }}
        transition={{
          duration: isSpeaking ? 0.5 : isDancing ? 0.8 : 0.5,
          repeat: isSpeaking || isDancing ? Infinity : 0,
        }}
      >
        {renderLabubu()}
        
        {/* Enhanced speaking indicator */}
        {isSpeaking && (
          <motion.div
            className="absolute -top-4 left-1/2 transform -translate-x-1/2"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
            }}
          >
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          </motion.div>
        )}
        
        {/* Dancing indicator */}
        {isDancing && (
          <motion.div
            className="absolute -top-8 left-1/2 transform -translate-x-1/2"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.8, 1, 0.8],
            }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
            }}
          >
            <div className="text-2xl">💃</div>
          </motion.div>
        )}
        
        {/* Mood indicator */}
        {mood === 'excited' && (
          <motion.div
            className="absolute -top-12 left-1/2 transform -translate-x-1/2"
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 0.3,
              repeat: Infinity,
            }}
          >
            <div className="text-xl">🤩</div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
