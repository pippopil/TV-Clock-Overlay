import React, { useState } from 'react';

interface AppBrandIconProps {
  size?: number;
  className?: string;
  alt?: string;
}

export const AppBrandIcon: React.FC<AppBrandIconProps> = ({
  size = 48,
  className = '',
  alt = 'Оригинальная иконка приложения TV Часы',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-[22%] overflow-hidden border border-slate-700/70 bg-[#0B0E14] shadow-lg shrink-0 ${className}`}
    >
      {!failed ? (
        <img
          src="/src/assets/images/tv_clock_app_icon_1796636263160.jpg"
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover scale-[1.08]"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="w-full h-full"
          role="img"
          aria-label={alt}
        >
          <rect width="64" height="64" rx="14" fill="#0B0E14" />
          <rect
            x="10"
            y="16"
            width="44"
            height="30"
            rx="4"
            fill="#141B27"
            stroke="#475569"
            strokeWidth="2.5"
          />
          <path d="M24 49 H40" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="44" cy="25" r="6" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          <circle cx="33" cy="25" r="4" fill="none" stroke="#F472B6" strokeWidth="2.5" />
        </svg>
      )}
    </div>
  );
};
