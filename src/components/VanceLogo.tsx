import React from "react";

interface VanceLogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function VanceLogo({
  className = "h-9 w-auto",
  width = 280,
  height = 80,
}: VanceLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 280 80"
      width={width}
      height={height}
      fill="none"
      className={className}
      role="img"
      aria-label="Vance Estates"
    >
      <g transform="translate(10, 8)">
        <path
          d="M8 6 H56 M4 10 H60 M8 54 H56 M4 58 H60"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="12"
          y1="10"
          x2="12"
          y2="54"
          stroke="#0F172A"
          strokeWidth="1.6"
        />
        <line
          x1="52"
          y1="10"
          x2="52"
          y2="54"
          stroke="#0F172A"
          strokeWidth="1.6"
        />
        <path
          d="M18 16 L32 48 L46 16"
          stroke="#0284C7"
          strokeWidth="2.8"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M25 22 H39 M25 22 V40 H39 M25 31 H36"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
      <text
        x="84"
        y="43"
        fontFamily="var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="26"
        fontWeight="800"
        letterSpacing="2"
        fill="#0F172A"
      >
        VANCE
      </text>
      <text
        x="85"
        y="60"
        fontFamily="var(--font-inter), 'Inter', system-ui, sans-serif"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="5.2"
        fill="#0284C7"
      >
        ESTATES
      </text>
    </svg>
  );
}
