import React from "react";

export interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 22 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4.5 6.8C4.5 4.98 5.98 3.5 7.8 3.5H16.2C18.02 3.5 19.5 4.98 19.5 6.8V14.2C19.5 16.02 18.02 17.5 16.2 17.5H9.7L5.85 20.38C5.2 20.87 4.5 20.41 4.5 19.6V6.8Z"
        fill="var(--color-primary)"
      />
      <path
        d="M8.9 10.7L11.1 12.9L15.6 8.3"
        stroke="var(--button-on-primary)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
