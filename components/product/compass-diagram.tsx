import type { CompassDirection } from "@/lib/types/catalog";

interface CompassDiagramProps {
  direction: CompassDirection;
}

const POINTS: Array<{ id: CompassDirection; label: string; x: number; y: number }> = [
  { id: "N", label: "N", x: 100, y: 24 },
  { id: "NE", label: "NE", x: 154, y: 46 },
  { id: "E", label: "E", x: 176, y: 100 },
  { id: "SE", label: "SE", x: 154, y: 154 },
  { id: "S", label: "S", x: 100, y: 176 },
  { id: "SW", label: "SW", x: 46, y: 154 },
  { id: "W", label: "W", x: 24, y: 100 },
  { id: "NW", label: "NW", x: 46, y: 46 },
];

export function CompassDiagram({ direction }: CompassDiagramProps) {
  const isAny = direction === "ANY";
  const isCenter = direction === "CENTER";

  return (
    <div className="flex items-center gap-4 rounded-card border border-brand-border bg-brand-ivory/40 p-4">
      <svg
        viewBox="0 0 200 200"
        className="h-28 w-28 shrink-0"
        role="img"
        aria-label={`Recommended placement direction: ${direction}`}
      >
        <circle cx="100" cy="100" r="88" fill="rgb(var(--brand-bg))" stroke="rgb(var(--brand-border))" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="rgb(var(--brand-accent))" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="100" y1="28" x2="100" y2="172" stroke="rgb(var(--brand-border))" strokeWidth="1" />
        <line x1="28" y1="100" x2="172" y2="100" stroke="rgb(var(--brand-border))" strokeWidth="1" />

        <circle
          cx="100"
          cy="100"
          r="14"
          fill={isCenter || isAny ? "rgb(var(--brand-primary))" : "rgb(var(--brand-ivory))"}
          stroke="rgb(var(--brand-accent))"
          strokeWidth="1.5"
        />
        <text
          x="100"
          y="104"
          textAnchor="middle"
          fontSize="8"
          fontWeight="600"
          fill={isCenter || isAny ? "rgb(var(--brand-bg))" : "rgb(var(--brand-muted))"}
        >
          {isAny ? "ANY" : "CTR"}
        </text>

        {POINTS.map((pt) => {
          const active = direction === pt.id;
          return (
            <g key={pt.id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 14 : 11}
                fill={active ? "rgb(var(--brand-primary))" : "rgb(var(--brand-surface))"}
                stroke={active ? "rgb(var(--brand-accent))" : "rgb(var(--brand-border))"}
                strokeWidth={active ? "2" : "1"}
              />
              <text
                x={pt.x}
                y={pt.y + 3.5}
                textAnchor="middle"
                fontSize="9"
                fontWeight={active ? "700" : "500"}
                fill={active ? "rgb(var(--brand-bg))" : "rgb(var(--brand-muted))"}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="space-y-1 text-xs">
        <p className="font-semibold uppercase tracking-wider text-brand-gold-dark">
          Ideal Zone: {direction === "ANY" ? "Flexible / Any Clean Space" : direction}
        </p>
        <p className="leading-relaxed text-brand-muted">
          Direction highlights serve as traditional cultural guidance; place wherever feels calm and
          practical in your space.
        </p>
      </div>
    </div>
  );
}
