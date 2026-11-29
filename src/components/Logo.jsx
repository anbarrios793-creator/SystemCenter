import { Link } from "react-router-dom";

export function LogoIcon({ className = "w-10 h-10 md:w-12 md:h-12 flex-shrink-0 drop-shadow-[0_0_10px_rgba(245,200,0,0.3)]" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="capTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <linearGradient id="capBottom" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a16207" />
          <stop offset="100%" stopColor="#713f12" />
        </linearGradient>
      </defs>
      
      <path d="M 25 45 L 25 65 C 25 76, 75 76, 75 65 L 75 45 L 50 58 Z" fill="url(#capBottom)" />
      
      <path d="M 50 18 L 85 38 L 50 58 L 15 38 Z" fill="url(#capTop)" />
      <path d="M 50 18 L 85 38 L 50 58 L 15 38 Z" stroke="#fef08a" strokeWidth="2" strokeLinejoin="round" opacity="0.8" />
      
      <path d="M 50 38 L 82 56" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="82" cy="56" r="3.5" fill="#fef08a" />
      <path d="M 80 59 L 78 72 M 82 59 L 82 74 M 84 59 L 86 72" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ asLink = true, onClick, className = "", textColor = "text-white" }) {
  const content = (
    <div className={`flex items-center gap-3 ${className}`}>
      <LogoIcon />
      <div className="flex flex-col justify-center text-left">
        <span className={`text-lg md:text-xl font-black leading-none tracking-tight ${textColor}`}>
          System Center <span style={{ color: "#f5c800" }}>SAS</span>
        </span>
        <span className="text-[10px] md:text-xs font-bold mt-1" style={{ color: "#a8bef0" }}>
          ¡Hacia la Excelencia!
        </span>
      </div>
    </div>
  );

  if (asLink) {
    return (
      <Link to="/" className="group notranslate block" translate="no" onClick={onClick}>
        <div className="transition-transform duration-300 group-hover:scale-[1.02] group-active:scale-[0.98]">
          {content}
        </div>
      </Link>
    );
  }

  return (
    <div className="notranslate" translate="no">
      {content}
    </div>
  );
}
