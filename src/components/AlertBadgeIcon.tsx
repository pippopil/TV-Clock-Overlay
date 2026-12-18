import React from 'react';
import { ResolvedAlertIconKind } from '../utils/clockLogic';
import { HomerDonutIcon } from './HomerDonutIcon';

interface AlertBadgeIconProps {
  kind: ResolvedAlertIconKind;
  size?: number;
  animated?: boolean;
  className?: string;
}

export const AlertBadgeIcon: React.FC<AlertBadgeIconProps> = ({
  kind,
  size = 44,
  animated = true,
  className = '',
}) => {
  if (kind === 'homer_donut') {
    return (
      <HomerDonutIcon size={size} animated={animated} className={className} />
    );
  }

  if (kind === 'neon_bell') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Иконка будильника"
        className={`${animated ? 'animate-pulse' : ''} ${className}`}
      >
        <circle cx="32" cy="32" r="28" fill="#F59E0B" fillOpacity="0.16" />
        <path
          d="M17 17 C20 12, 24 10, 27 12"
          stroke="#FBBF24"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M47 17 C44 12, 40 10, 37 12"
          stroke="#FBBF24"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M32 14 C23 14, 18 21, 18 30 L18 39 L14 44 L50 44 L46 39 L46 30 C46 21, 41 14, 32 14 Z"
          fill="#F59E0B"
          stroke="#FEF3C7"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M27 46 C27.8 49.5, 29.8 51.5, 32 51.5 C34.2 51.5, 36.2 49.5, 37 46"
          fill="#FDE68A"
        />
        <circle cx="32" cy="11" r="2.6" fill="#FDE047" />
      </svg>
    );
  }

  if (kind === 'reminder_star') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Иконка напоминания"
        className={`${animated ? 'animate-pulse' : ''} ${className}`}
      >
        <circle cx="32" cy="32" r="28" fill="#06B6D4" fillOpacity="0.16" />
        <path
          d="M32 11 L37.8 24.2 L52 25.8 L41.2 35.4 L44.2 49.5 L32 42.2 L19.8 49.5 L22.8 35.4 L12 25.8 L26.2 24.2 Z"
          fill="#22D3EE"
          stroke="#ECFEFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="5" fill="#083344" />
      </svg>
    );
  }

  // minimal_pulse
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Световой индикатор уведомления"
      className={`${animated ? 'animate-pulse' : ''} ${className}`}
    >
      <circle
        cx="32"
        cy="32"
        r="24"
        stroke="#34D399"
        strokeOpacity="0.35"
        strokeWidth="3"
      />
      <circle
        cx="32"
        cy="32"
        r="15"
        stroke="#10B981"
        strokeWidth="4"
      />
      <circle cx="32" cy="32" r="6" fill="#6EE7B7" />
    </svg>
  );
};
