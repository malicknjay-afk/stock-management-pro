import React from "react";

interface AzeeLogoProps {
  compact?: boolean;
}

export function AzeeLogo({ compact = false }: AzeeLogoProps) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        {/* Ambient emerald glow behind the 3D mark */}
        <div className="absolute inset-0 rounded-xl bg-primary/25 blur-md" />
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-9 w-9 drop-shadow-[0_4px_12px_rgba(34,197,94,0.35)]"
          aria-hidden="true"
        >
          {/* Top face */}
          <path
            d="M20 4L34 11.5L20 19L6 11.5L20 4Z"
            fill="url(#azeeTop)"
          />
          {/* Left face */}
          <path
            d="M6 11.5L20 19V35.5L6 28V11.5Z"
            fill="url(#azeeLeft)"
          />
          {/* Right face */}
          <path
            d="M34 11.5L20 19V35.5L34 28V11.5Z"
            fill="url(#azeeRight)"
          />
          {/* Crisp inner A / bolt cut */}
          <path
            d="M20 10.5L26 13.8L20 17L14 13.8L20 10.5Z"
            fill="#07111F"
            fillOpacity="0.35"
          />
          <path
            d="M20 19V35.5"
            stroke="#86EFAC"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <defs>
            <linearGradient
              id="azeeTop"
              x1="6"
              y1="4"
              x2="34"
              y2="19"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4ADE80" />
              <stop offset="1" stopColor="#22C55E" />
            </linearGradient>
            <linearGradient
              id="azeeLeft"
              x1="6"
              y1="11.5"
              x2="20"
              y2="35.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#22C55E" />
              <stop offset="1" stopColor="#15803D" />
            </linearGradient>
            <linearGradient
              id="azeeRight"
              x1="20"
              y1="19"
              x2="34"
              y2="35.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#16A34A" />
              <stop offset="1" stopColor="#0D572A" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[19px] font-bold tracking-[0.08em] text-foreground">
            AZEE
          </span>
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-muted-foreground">
            Management
          </span>
        </div>
      )}
    </div>
  );
}
