interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className = "", size = 32 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background circle with gradient */}
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(217, 91%, 60%)" />
          <stop offset="100%" stopColor="hsl(173, 58%, 39%)" />
        </linearGradient>
      </defs>
      
      {/* Main circle */}
      <circle cx="50" cy="50" r="45" fill="url(#logoGradient)" />
      
      {/* CRM letters stylized */}
      <g fill="white" fontFamily="Arial, sans-serif" fontWeight="bold">
        {/* C */}
        <path d="M25 35 Q20 35 20 40 L20 60 Q20 65 25 65 L30 65 Q32 65 32 62 Q32 60 30 60 L25 60 Q23 60 23 58 L23 42 Q23 40 25 40 L30 40 Q32 40 32 37 Q32 35 30 35 Z" />
        
        {/* R */}
        <path d="M40 35 L40 65 L43 65 L43 52 L47 52 L52 65 L55 65 L50 52 Q53 52 53 47 L53 40 Q53 35 48 35 Z M43 38 L48 38 Q50 38 50 40 L50 47 Q50 49 48 49 L43 49 Z" />
        
        {/* M */}
        <path d="M65 35 L65 65 L68 65 L68 42 L73 58 L76 58 L81 42 L81 65 L84 65 L84 35 L79 35 L74.5 52 L70 35 Z" />
      </g>
      
      {/* Spotlight beam effect */}
      <g opacity="0.3">
        <path d="M50 20 L45 35 L55 35 Z" fill="white" />
        <circle cx="50" cy="15" r="3" fill="white" />
      </g>
      
      {/* Small dots for automation/connection theme */}
      <circle cx="15" cy="25" r="2" fill="white" opacity="0.7" />
      <circle cx="85" cy="25" r="2" fill="white" opacity="0.7" />
      <circle cx="15" cy="75" r="2" fill="white" opacity="0.7" />
      <circle cx="85" cy="75" r="2" fill="white" opacity="0.7" />
      
      {/* Connection lines */}
      <line x1="15" y1="25" x2="35" y2="35" stroke="white" strokeWidth="1" opacity="0.4" />
      <line x1="85" y1="25" x2="65" y2="35" stroke="white" strokeWidth="1" opacity="0.4" />
      <line x1="15" y1="75" x2="35" y2="65" stroke="white" strokeWidth="1" opacity="0.4" />
      <line x1="85" y1="75" x2="65" y2="65" stroke="white" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}