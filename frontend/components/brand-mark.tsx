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
        d="M12 2.5L4.5 5.6V11.3C4.5 16.1 7.7 20.1 12 21.5C16.3 20.1 19.5 16.1 19.5 11.3V5.6L12 2.5Z"
        stroke="var(--color-primary)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.1L11.1 14.2L15.4 9.7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
