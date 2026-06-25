import React from 'react';

interface PatientPortraitProps {
  id: string; // e.g. "male-young-01", "female-elderly-01"
  className?: string;
}

export const PatientPortrait: React.FC<PatientPortraitProps> = ({ id, className = '' }) => {
  // Common container wrapper for patient portraits
  const wrapperStyle = `relative flex items-center justify-center rounded-2xl overflow-hidden aspect-square border bg-slate-100 border-slate-200/60 dark:bg-slate-900/50 dark:border-hospital-dark-border shadow-inner ${className}`;

  // 1. Male - Young Adult
  const renderMaleYoung = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="gradMY" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#gradMY)" />
      
      {/* Neck */}
      <rect x="88" y="125" width="24" height="25" fill="#fbcfe8" rx="2" />
      {/* T-Shirt/Scrubs */}
      <path d="M 50 200 L 50 150 Q 50 135 70 135 L 130 135 Q 150 135 150 150 L 150 200 Z" fill="#0d9488" />
      <path d="M 100 135 L 85 160 L 115 160 Z" fill="#0f766e" /> {/* V-Neck cut */}
      
      {/* Face */}
      <circle cx="100" cy="90" r="40" fill="#fce7f3" />
      
      {/* Hair (Modern short cut) */}
      <path d="M 60 90 C 55 60 70 45 100 45 C 130 45 145 60 140 90 C 135 88 128 85 120 85 C 110 85 105 88 100 88 C 95 88 90 85 80 85 C 72 85 65 88 60 90 Z" fill="#1e293b" />
      
      {/* Eyes & Eyebrows */}
      <path d="M 80 78 Q 85 75 90 78" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M 110 78 Q 115 75 120 78" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="85" cy="85" r="3.5" fill="#1e293b" />
      <circle cx="115" cy="85" r="3.5" fill="#1e293b" />
      
      {/* Nose & Mouth */}
      <path d="M 100 88 L 100 95 L 97 97" stroke="#db2777" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M 88 108 Q 100 115 112 108" stroke="#db2777" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );

  // 2. Female - Young Adult
  const renderFemaleYoung = () => (
    <svg xmlns="http://www.w3.org/250" viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="gradFY" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef2f2" />
          <stop offset="100%" stopColor="#fee2e2" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#gradFY)" />
      
      {/* Long Hair Backing */}
      <path d="M 55 90 Q 55 160 70 180 M 145 90 Q 145 160 130 180" stroke="#78350f" strokeWidth="20" strokeLinecap="round" fill="none" />
      
      {/* Neck */}
      <rect x="88" y="125" width="24" height="25" fill="#fed7aa" rx="2" />
      {/* Scrubs */}
      <path d="M 50 200 L 50 150 Q 50 135 70 135 L 130 135 Q 150 135 150 150 L 150 200 Z" fill="#0284c7" />
      <path d="M 100 135 L 88 158 L 112 158 Z" fill="#0369a1" />
      
      {/* Face */}
      <circle cx="100" cy="90" r="38" fill="#ffedd5" />
      
      {/* Front Hair/Bangs */}
      <path d="M 62 85 Q 100 50 138 85 Q 120 75 100 80 Q 80 75 62 85 Z" fill="#78350f" />
      
      {/* Eyes & Specs (Young Scholar) */}
      <circle cx="84" cy="85" r="3.5" fill="#27272a" />
      <circle cx="116" cy="85" r="3.5" fill="#27272a" />
      <circle cx="84" cy="85" r="10" stroke="#0284c7" strokeWidth="2" fill="none" />
      <circle cx="116" cy="85" r="10" stroke="#0284c7" strokeWidth="2" fill="none" />
      <line x1="94" y1="85" x2="106" y2="85" stroke="#0284c7" strokeWidth="2" />

      {/* Nose & Smile */}
      <path d="M 100 90 L 100 95 L 98 97" stroke="#ea580c" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M 90 106 Q 100 114 110 106" stroke="#ea580c" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );

  // 3. Male - Middle Age
  const renderMaleMid = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="gradMM" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0fdf4" />
          <stop offset="100%" stopColor="#dcfce7" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#gradMM)" />
      
      {/* Neck */}
      <rect x="88" y="125" width="24" height="25" fill="#f5d0fe" rx="2" />
      {/* Lab Coat */}
      <path d="M 50 200 L 50 150 Q 50 135 70 135 L 130 135 Q 150 135 150 150 L 150 200 Z" fill="#e2e8f0" />
      <path d="M 100 135 L 80 200 M 100 135 L 120 200" stroke="#cbd5e1" strokeWidth="4" />
      <path d="M 80 135 L 65 170 M 120 135 L 135 170" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" /> {/* Stethoscope hanger */}

      {/* Face */}
      <circle cx="100" cy="90" r="40" fill="#fae8ff" />
      
      {/* Hair (Parted brown hair) */}
      <path d="M 60 85 C 60 50 80 40 100 45 C 120 40 140 50 140 85 C 130 75 110 75 100 78 C 90 75 70 75 60 85 Z" fill="#451a03" />

      {/* Eyes & Brows */}
      <path d="M 78 76 Q 85 73 92 76" stroke="#451a03" strokeWidth="2.5" fill="none" />
      <path d="M 108 76 Q 115 73 122 76" stroke="#451a03" strokeWidth="2.5" fill="none" />
      <circle cx="85" cy="84" r="3.5" fill="#451a03" />
      <circle cx="115" cy="84" r="3.5" fill="#451a03" />

      {/* Nose & Mustache */}
      <path d="M 100 87 L 100 94 L 98 96" stroke="#c026d3" strokeWidth="2" fill="none" />
      <path d="M 82 105 Q 100 100 118 105 C 110 110 90 110 82 105 Z" fill="#451a03" /> {/* Mustache */}
      <path d="M 90 114 Q 100 118 110 114" stroke="#c026d3" strokeWidth="2" fill="none" />
    </svg>
  );

  // 4. Female - Middle Age
  const renderFemaleMid = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="gradFM" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="100%" stopColor="#ffedd5" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#gradFM)" />
      
      {/* Styled Hair */}
      <path d="M 52 90 Q 45 40 100 35 Q 155 40 148 90 C 158 120 152 160 140 170 M 52 90 C 42 120 48 160 60 170" stroke="#1c1917" strokeWidth="16" strokeLinecap="round" fill="none" />

      {/* Neck */}
      <rect x="88" y="125" width="24" height="25" fill="#fed7aa" rx="2" />
      {/* scrubs */}
      <path d="M 50 200 L 50 150 Q 50 135 70 135 L 130 135 Q 150 135 150 150 L 150 200 Z" fill="#0f766e" />
      <path d="M 100 135 L 86 160 L 114 160 Z" fill="#0d9488" />

      {/* Face */}
      <circle cx="100" cy="90" r="38" fill="#ffedd5" />

      {/* Eyes & Red Specs */}
      <circle cx="84" cy="85" r="3.5" fill="#1c1917" />
      <circle cx="116" cy="85" r="3.5" fill="#1c1917" />
      <rect x="74" y="77" width="20" height="15" rx="3" stroke="#be123c" strokeWidth="2" fill="none" />
      <rect x="106" y="77" width="20" height="15" rx="3" stroke="#be123c" strokeWidth="2" fill="none" />
      <line x1="94" y1="85" x2="106" y2="85" stroke="#be123c" strokeWidth="2" />

      {/* Nose & Mouth */}
      <path d="M 100 90 L 100 95 L 98 97" stroke="#ea580c" strokeWidth="2" fill="none" />
      <path d="M 92 108 Q 100 114 108 108" stroke="#ea580c" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );

  // 5. Male - Elderly
  const renderMaleElderly = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="gradME" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#faf5ff" />
          <stop offset="100%" stopColor="#f3e8ff" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#gradME)" />
      
      {/* Neck */}
      <rect x="88" y="125" width="24" height="25" fill="#fed7aa" rx="2" />
      {/* Hospital Gown */}
      <path d="M 50 200 L 50 150 Q 50 135 70 135 L 130 135 Q 150 135 150 150 L 150 200 Z" fill="#94a3b8" />
      <path d="M 100 135 L 90 162 L 110 162 Z" fill="#64748b" />

      {/* Face (wrinkled) */}
      <circle cx="100" cy="90" r="40" fill="#ffedd5" />
      {/* Wrinkles */}
      <path d="M 72 70 Q 100 64 128 70 M 74 65 Q 100 58 126 65" stroke="#fdba74" strokeWidth="1.5" fill="none" />

      {/* Hair (Balding, gray hair at sides) */}
      <path d="M 60 90 C 58 75 62 65 72 60 C 65 70 65 85 66 95" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M 140 90 C 142 75 138 65 128 60 C 135 70 135 85 134 95" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="100" cy="48" r="8" fill="none" /> {/* Bald top */}

      {/* Eyes (Droopy) & Glasses */}
      <path d="M 78 82 Q 85 84 92 82 M 108 82 Q 115 84 122 82" stroke="#475569" strokeWidth="2" fill="none" />
      <circle cx="85" cy="86" r="2.5" fill="#475569" />
      <circle cx="115" cy="86" r="2.5" fill="#475569" />

      {/* Nose & Frown (Clinical distress) */}
      <path d="M 100 87 L 100 96 L 97 98" stroke="#ea580c" strokeWidth="2" fill="none" />
      <path d="M 90 114 Q 100 107 110 114" stroke="#ea580c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );

  // 6. Female - Elderly
  const renderFemaleElderly = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="gradFE" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff5f5" />
          <stop offset="100%" stopColor="#ffe3e3" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#gradFE)" />
      
      {/* Bun Hair (Gray bun) */}
      <circle cx="100" cy="40" r="16" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M 55 90 C 50 60 70 45 100 45 C 130 45 150 60 145 90 C 130 75 70 75 55 90 Z" fill="#cbd5e1" />

      {/* Neck */}
      <rect x="88" y="125" width="24" height="25" fill="#ffedd5" rx="2" />
      {/* Patient Gown */}
      <path d="M 50 200 L 50 150 Q 50 135 70 135 L 130 135 Q 150 135 150 150 L 150 200 Z" fill="#94a3b8" />
      <path d="M 100 135 L 88 158 L 112 158 Z" fill="#64748b" />

      {/* Face (Elderly wrinkled) */}
      <circle cx="100" cy="90" r="38" fill="#ffedd5" />
      <path d="M 75 72 Q 100 68 125 72" stroke="#fdba74" strokeWidth="1.5" fill="none" />
      
      {/* Eyes & Round Wire Glasses */}
      <circle cx="84" cy="85" r="2.5" fill="#334155" />
      <circle cx="116" cy="85" r="2.5" fill="#334155" />
      <circle cx="84" cy="85" r="11" stroke="#475569" strokeWidth="1.5" fill="none" />
      <circle cx="116" cy="85" r="11" stroke="#475569" strokeWidth="1.5" fill="none" />
      <line x1="95" y1="85" x2="105" y2="85" stroke="#475569" strokeWidth="1.5" />

      {/* Nose & Soft Frown */}
      <path d="M 100 90 L 100 95 L 98 97" stroke="#ea580c" strokeWidth="2" fill="none" />
      <path d="M 91 112 Q 100 107 109 112" stroke="#ea580c" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );

  const getPortrait = () => {
    if (id.startsWith('male-young')) return renderMaleYoung();
    if (id.startsWith('female-young')) return renderFemaleYoung();
    if (id.startsWith('male-midage')) return renderMaleMid();
    if (id.startsWith('female-midage')) return renderFemaleMid();
    if (id.startsWith('male-elderly')) return renderMaleElderly();
    if (id.startsWith('female-elderly')) return renderFemaleElderly();
    
    // Fallback if ID is different or malformed
    if (id.startsWith('female')) return renderFemaleYoung();
    return renderMaleYoung();
  };

  return (
    <div className={wrapperStyle}>
      {getPortrait()}
    </div>
  );
};
export default PatientPortrait;
