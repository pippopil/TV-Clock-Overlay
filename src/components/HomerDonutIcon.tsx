import React from 'react';

interface HomerDonutIconProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export const HomerDonutIcon: React.FC<HomerDonutIconProps> = ({
  className = '',
  size = 44,
  animated = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animated ? 'animate-donut-alert' : ''} ${className}`}
      role="img"
      aria-label="Иконка Гомера с розовым пончиком"
    >
      {/* Subtle warm halo behind character when alert is active */}
      {animated && (
        <circle cx="32" cy="34" r="28" fill="rgba(251, 191, 36, 0.16)" />
      )}

      {/* White shirt collar */}
      <path
        d="M14 54C16 48 21 46 27 46C33 46 37 48 39 54H14Z"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Head silhouette */}
      <path
        d="M25 9C16.5 9 12 15.5 12 24.5V39.5C12 46.5 17.5 51 25.5 51C33.5 51 39 46.5 39 39.5V23.5C39 14.5 33.5 9 25 9Z"
        fill="#FDD835"
        stroke="#0F172A"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Two signature hairs on top */}
      <path
        d="M20.5 9.5C19.5 4.8 25.2 4 26 9M25.8 9.2C26.8 4.6 31.8 5 30.8 9.6"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Ear */}
      <path
        d="M12 29.5C8.5 29.5 8.5 36 12 36"
        fill="#FDD835"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10.8 31.8C9.8 32.3 9.8 33.6 10.8 34.1"
        stroke="#0F172A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Left & Right Eyes */}
      <circle cx="27.5" cy="23.5" r="5.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <circle cx="35.5" cy="23.5" r="4.8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <circle cx="28.6" cy="23.5" r="1.6" fill="#0F172A" />
      <circle cx="36.6" cy="23.5" r="1.6" fill="#0F172A" />

      {/* Nose */}
      <path
        d="M34 28.5H39.5C41.2 28.5 41.8 32 39.2 32.5H34.5"
        fill="#FDD835"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Beard / Stubble Muzzle */}
      <path
        d="M21 36C21 32 39.5 32 40.5 37.8C41.2 43.2 35.5 47.5 27 47.5C21.5 47.5 21 41.5 21 36Z"
        fill="#D6A46D"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Happy mouth smile */}
      <path
        d="M28 40.5C31.5 42.2 35.5 41.4 37.5 39.2"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Pink Frosted Donut held at bottom-right */}
      <g transform="translate(36, 31)">
        {/* Dough base */}
        <circle cx="12.5" cy="12.5" r="11" fill="#E59A54" stroke="#0F172A" strokeWidth="2" />
        {/* Pink icing */}
        <path
          d="M12.5 3C17.8 3 22 7.2 22 12.2C22 15.2 20.5 17.8 18.2 19.4C16.8 18.5 15.8 19.8 14.3 20.2C12.7 20.6 11.4 19.3 9.7 19.8C8 20.3 6.2 18.6 4.9 16.9C3.6 15.1 3 13.6 3 12C3 7.1 7.3 3 12.5 3Z"
          fill="#F472B6"
        />
        {/* Donut center hole */}
        <circle cx="12.5" cy="12.5" r="3.4" fill="#0B0E14" stroke="#0F172A" strokeWidth="1.6" />
        {/* Colorful sprinkles */}
        <line x1="7.5" y1="7.5" x2="9.6" y2="9.2" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="15.5" y1="6.8" x2="17.5" y2="8.5" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="18" y1="13.5" x2="16.2" y2="15.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="6.4" y1="14.2" x2="8.2" y2="12.6" stroke="#A3E635" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
};
