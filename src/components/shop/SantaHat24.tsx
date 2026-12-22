export default function SantaHat24({ enabled = true }: { enabled?: boolean }) {
  if (!enabled) return null;

  return (
    <svg
      viewBox="0 0 48 32"
      aria-hidden="true"
      className="pointer-events-none absolute -top-2.5 -right-2.5 h-4 w-6 -rotate-6 drop-shadow-sm sm:h-5 sm:w-7"
    >
      <path
        d="M8 23 C11 11, 22 5, 34 8 C39 9.5, 42 13, 44 17 L39 19 C37 15, 34 13, 30 12.5 C23 11.5, 17 16, 15 23 Z"
        fill="#dc2626"
      />
      <rect x="6" y="21" width="22" height="5.5" rx="2.75" fill="#f4f4f5" />
      <circle cx="42.5" cy="18.5" r="3.4" fill="#ffffff" />
    </svg>
  );
}
