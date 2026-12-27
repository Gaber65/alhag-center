import React, { useId } from 'react';

interface AlhagLogoProps {
  className?: string;
  size?: number;
}

/**
 * Vector emblem modeled faithfully after Al-Hag Abdelrahim Center's physical 3D storefront sign:
 * Structured trapezoid shopping bag with dual eyelet rings, arched handle, and sweeping crescent ribbon.
 */
export const AlhagLogo: React.FC<AlhagLogoProps> = ({ className = '', size = 48 }) => {
  const uid = useId().replace(/:/g, '');
  const foilId = `gold_foil_${uid}`;
  const highlightId = `gold_hi_${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={foilId} x1="14" y1="8" x2="80" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAD18A" />
          <stop offset="45%" stopColor="#C9A24D" />
          <stop offset="78%" stopColor="#E7CC82" />
          <stop offset="100%" stopColor="#A9822F" />
        </linearGradient>
        <linearGradient id={highlightId} x1="8" y1="48" x2="88" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E1A4" />
          <stop offset="55%" stopColor="#CFA852" />
          <stop offset="100%" stopColor="#9E7727" />
        </linearGradient>
      </defs>

      {/* Bag Back Depth Fold */}
      <path
        d="M28 28L31.5 24.5H61.5L65 28H28Z"
        fill="#9B7526"
        opacity="0.7"
      />

      {/* Arched Bag Handle */}
      <path
        d="M36.5 31V21.5C36.5 15.1487 41.6487 10 48 10C54.3513 10 59.5 15.1487 59.5 21.5V31"
        stroke={`url(#${foilId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Main Structured Shopping Bag Body */}
      <path
        d="M26.5 27.5H69.5L73.2 61.5C73.45 63.85 71.61 65.9 69.25 65.9H26.75C24.39 65.9 22.55 63.85 22.8 61.5L26.5 27.5Z"
        fill={`url(#${foilId})`}
      />

      {/* Dual Handle Eyelets (matching the physical 3D storefront sign) */}
      <circle cx="36.5" cy="34.5" r="3" fill="#07152B" />
      <circle cx="59.5" cy="34.5" r="3" fill="#07152B" />
      <circle cx="36.5" cy="34.5" r="1.4" fill={`url(#${highlightId})`} />
      <circle cx="59.5" cy="34.5" r="1.4" fill={`url(#${highlightId})`} />

      {/* Subtle Navy Cutout Gap behind the Crescent Swoosh */}
      <path
        d="M12 56.5C26 67 56 64 83 45.5"
        stroke="#07152B"
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* Sweeping Crescent Ribbon (signature element of Al-Hag storefront sign) */}
      <path
        d="M10 55.5C24.5 67.2 56.5 64.5 85 44.5C61.5 58.2 31 59.8 15.5 51.2C12.8 49.7 9.5 53.2 10 55.5Z"
        fill={`url(#${highlightId})`}
      />
      <path
        d="M21 68.5C37 74.2 58.5 70.5 76 58.5"
        stroke={`url(#${foilId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.88"
      />
    </svg>
  );
};
