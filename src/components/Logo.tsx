import React from 'react';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark' | 'auto';
}

export default function Logo({ 
  className = '', 
  iconOnly = false, 
  size = 'md',
  theme = 'auto' 
}: LogoProps) {
  // Dimensions based on size prop
  const iconSize = {
    sm: 'h-8 w-10',
    md: 'h-12 w-14',
    lg: 'h-16 w-20',
  }[size];

  const titleSize = {
    sm: 'text-base',
    md: 'text-2xl',
    lg: 'text-3xl',
  }[size];

  const subtitleSize = {
    sm: 'text-[7px]',
    md: 'text-[10px]',
    lg: 'text-[12px]',
  }[size];

  // Theme-based text colors
  const textPrimaryColor = {
    light: 'text-[#1B3674]',
    dark: 'text-white',
    auto: 'text-[#1B3674] dark:text-white'
  }[theme];

  const subtitleColor = {
    light: 'text-slate-800',
    dark: 'text-slate-300',
    auto: 'text-slate-800 dark:text-slate-300'
  }[theme];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Dynamic, High-Fidelity SVG Icon representing "cp" and pool waves */}
      <svg 
        viewBox="0 0 120 100" 
        className={`${iconSize} shrink-0`} 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Skewed bright blue brand box */}
        <rect 
          x="35" 
          y="15" 
          width="50" 
          height="50" 
          rx="6" 
          fill="#009EE0" 
          transform="skewX(-10)" 
        />

        {/* Calligraphy-styled letter 'c' in white */}
        <path 
          d="M 52 28 C 45 28, 41 33, 41 40 C 41 47, 46 52, 53 52 C 58 52, 60 49, 61 47" 
          stroke="white" 
          strokeWidth="4.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />

        {/* Calligraphy-styled letter 'p' in white (overlapping skewed box) */}
        <path 
          d="M 64 24 L 59 58 M 62 28 C 68 24, 76 27, 76 34 C 76 41, 68 45, 62 44" 
          stroke="white" 
          strokeWidth="4.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />

        {/* Flowing Water Waves (Cyan/Blue double wave) */}
        {/* Wave 1: Navy Blue back-wave */}
        <path 
          d="M 5 72 C 25 60, 35 84, 55 72 C 75 60, 85 84, 105 72 C 115 66, 118 64, 115 76 C 112 88, 105 84, 85 90 C 65 96, 55 84, 35 90 C 15 96, 8 84, 5 82 Z" 
          fill="#1B3674" 
        />
        
        {/* Wave 2: Cyan front-wave (slightly offset for depth) */}
        <path 
          d="M 5 80 C 20 70, 30 90, 45 80 C 60 70, 70 90, 85 80 C 95 73, 105 77, 108 82 C 100 87, 85 84, 75 88 C 65 92, 55 83, 40 88 C 25 93, 15 84, 5 90 Z" 
          fill="#009EE0" 
        />
      </svg>

      {/* Brand Text Section */}
      {!iconOnly && (
        <div className="flex flex-col justify-center leading-none">
          <div className={`font-display font-black italic tracking-tight ${titleSize} flex items-baseline gap-1`}>
            <span className="text-[#009EE0]">CONS</span>
            <span className={textPrimaryColor}>PISCINA</span>
          </div>
          <div className={`font-sans font-bold tracking-wider uppercase opacity-90 ${subtitleSize} ${subtitleColor} mt-1`}>
            Loja de Consumíveis e Acessórios para Piscina
          </div>
        </div>
      )}
    </div>
  );
}
