import { PRODUCT } from "@/lib/config";

export function Brand({ label = PRODUCT }: { label?: string }) {
  return (
    <span className="brand">
      <span className="brand-mark">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" fill="#0B0A09" />
          <path d="M4 7l8 6 8-6" stroke="#FF5A36" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-text">{label}</span>
    </span>
  );
}
