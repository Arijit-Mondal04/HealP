interface HealPLogoMarkProps {
  className?: string;
}

/**
 * Shared 32x32 (default) HealP logo SVG matching app/icon.svg:
 * dark teal rounded square (#00635D), bold white H, mint-teal superscript +.
 */
export function HealPLogoMark({
  className = "h-8 w-8 shrink-0",
}: HealPLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="#00635D" />
      <rect x="13" y="16" width="7" height="32" rx="2" fill="#FFFFFF" />
      <rect x="30" y="16" width="7" height="32" rx="2" fill="#FFFFFF" />
      <rect x="13" y="29" width="24" height="6.5" rx="1.5" fill="#FFFFFF" />
      <rect x="44" y="19" width="4.5" height="14" rx="1.5" fill="#5EEAD4" />
      <rect x="39.25" y="23.75" width="14" height="4.5" rx="1.5" fill="#5EEAD4" />
    </svg>
  );
}
