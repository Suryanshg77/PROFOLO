"use client";

export default function ProfoloLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="7" fill="#174F3D" stroke="#D6AD57" strokeWidth="1.25" />
      <rect x="8" y="19" width="4.5" height="9" rx="1.2" fill="#E8D5A5" />
      <rect x="15.75" y="13.5" width="4.5" height="14.5" rx="1.2" fill="#D6AD57" />
      <rect x="23.5" y="8" width="4.5" height="20" rx="1.2" fill="#FFFFFF" />
    </svg>
  );
}