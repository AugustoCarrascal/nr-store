"use client";

const LIGHT_COLORS = [
  "bg-red-500 shadow-[0_0_10px_2px_rgba(239,68,68,0.85)]",
  "bg-amber-300 shadow-[0_0_10px_2px_rgba(252,211,77,0.85)]",
  "bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.85)]",
  "bg-sky-400 shadow-[0_0_10px_2px_rgba(56,189,248,0.85)]",
];

const SNOWFLAKES = [
  { left: "4%", size: "text-xs", delay: "0s", duration: "11s" },
  { left: "14%", size: "text-sm", delay: "2s", duration: "14s" },
  { left: "26%", size: "text-[10px]", delay: "4s", duration: "12s" },
  { left: "38%", size: "text-xs", delay: "1s", duration: "15s" },
  { left: "51%", size: "text-sm", delay: "3s", duration: "13s" },
  { left: "63%", size: "text-[10px]", delay: "5s", duration: "11s" },
  { left: "75%", size: "text-xs", delay: "2.5s", duration: "16s" },
  { left: "86%", size: "text-sm", delay: "0.5s", duration: "12s" },
  { left: "94%", size: "text-[10px]", delay: "3.5s", duration: "14s" },
];

export default function ChristmasDecor() {
  return (
    <>
      <style>{`
        @keyframes xmasTwinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.86); }
        }
        @keyframes xmasSnow {
          0% { transform: translateY(-10vh) translateX(0); opacity: 0; }
          10% { opacity: 0.65; }
          90% { opacity: 0.5; }
          100% { transform: translateY(105vh) translateX(18px); opacity: 0; }
        }
      `}</style>

      {/* Guirnalda de luces fija arriba */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 overflow-hidden"
      >
        <div className="h-[2px] w-full bg-zinc-800/90" />
        <div className="flex items-start justify-around px-1">
          {Array.from({ length: 24 }).map((_, i) => {
            const color = LIGHT_COLORS[i % LIGHT_COLORS.length];
            const mobileHide = i % 2 === 1 ? "hidden sm:flex" : "flex";
            return (
              <div key={i} className={`${mobileHide} flex-col items-center`}>
                <span className="h-1.5 w-1 bg-zinc-700" />
                <span
                  className={`h-2.5 w-2 rounded-full sm:h-3 sm:w-2.5 ${color}`}
                  style={{
                    animation: `xmasTwinkle ${1.6 + (i % 4) * 0.45}s ease-in-out infinite`,
                    animationDelay: `${(i % 5) * 0.25}s`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Nieve sutil de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      >
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className={`absolute -top-6 select-none text-white/70 ${flake.size}`}
            style={{
              left: flake.left,
              animation: `xmasSnow ${flake.duration} linear infinite`,
              animationDelay: flake.delay,
            }}
          >
            ❄
          </span>
        ))}
      </div>
    </>
  );
}
