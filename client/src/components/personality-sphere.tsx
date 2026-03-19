import { useState } from "react";
import type { PersonalityScores } from "@shared/schema";
import { getDominantType } from "@/lib/scoring";

interface MapProps {
  userScores?: PersonalityScores;
  userName?: string;
  colleagueScores?: { name: string; scores: PersonalityScores }[];
  size?: number;
  defaultSelected?: "user" | "colleague";
  onSelect?: (person: { name: string; scores: PersonalityScores; isUser: boolean } | null) => void;
}

const TYPE_META = {
  Pioneer: { color: "var(--type-pioneer)", label: "Pioneer", qx: -1, qy: 1 },
  Driver: { color: "var(--type-driver)", label: "Driver", qx: 1, qy: 1 },
  Integrator: { color: "var(--type-integrator)", label: "Integrator", qx: -1, qy: -1 },
  Guardian: { color: "var(--type-guardian)", label: "Guardian", qx: 1, qy: -1 },
} as const;

type TypeKey = keyof typeof TYPE_META;

function scoresToXY(scores: PersonalityScores): { x: number; y: number } {
  const total = scores.Pioneer + scores.Driver + scores.Integrator + scores.Guardian || 1;
  const p = scores.Pioneer / total;
  const d = scores.Driver / total;
  const i = scores.Integrator / total;
  const g = scores.Guardian / total;
  const x = (d + g) - (p + i);
  const y = (p + d) - (i + g);
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
}

interface Person {
  id: string;
  name: string;
  scores: PersonalityScores;
  isUser: boolean;
}

export function PersonalitySphere({ userScores, userName, colleagueScores = [], size = 400, defaultSelected = "user", onSelect }: MapProps) {
  const half = size / 2;
  const plotRadius = size * 0.38;
  const padding = size * 0.12;

  const people: Person[] = [];
  if (userScores) {
    people.push({ id: "__user__", name: userName || "You", scores: userScores, isUser: true });
  }
  colleagueScores.forEach((c, i) => {
    people.push({ id: `col-${i}`, name: c.name, scores: c.scores, isUser: false });
  });

  const [selectedId, setSelectedId] = useState<string>(defaultSelected === "colleague" ? "col-0" : "__user__");
  const selected = people.find((p) => p.id === selectedId) || people[0];
  const displayScores = selected?.scores;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    const person = people.find((p) => p.id === id);
    if (person && onSelect) {
      onSelect({ name: person.name, scores: person.scores, isUser: person.isUser });
    }
  };

  return (
    <div className="flex flex-col items-center gap-3" data-testid="personality-map">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="cursor-default"
      >
        <defs>
          {Object.entries(TYPE_META).map(([type, meta]) => (
            <radialGradient key={type} id={`quad-${type}`} cx="50%" cy="50%" r="80%">
              <stop offset="0%" stopColor={meta.color} stopOpacity="0.12" />
              <stop offset="100%" stopColor={meta.color} stopOpacity="0.02" />
            </radialGradient>
          ))}
        </defs>

        <rect
          x={padding} y={padding}
          width={size - padding * 2} height={size - padding * 2}
          rx="12"
          fill="var(--chart-bg)"
          stroke="var(--chart-stroke)"
          strokeWidth="1"
        />

        <rect x={padding} y={padding} width={(size - padding * 2) / 2} height={(size - padding * 2) / 2} fill="url(#quad-Pioneer)" rx="12" />
        <rect x={half} y={padding} width={(size - padding * 2) / 2} height={(size - padding * 2) / 2} fill="url(#quad-Driver)" />
        <rect x={padding} y={half} width={(size - padding * 2) / 2} height={(size - padding * 2) / 2} fill="url(#quad-Integrator)" />
        <rect x={half} y={half} width={(size - padding * 2) / 2} height={(size - padding * 2) / 2} fill="url(#quad-Guardian)" rx="12" />

        <line x1={padding} y1={half} x2={size - padding} y2={half} stroke="var(--chart-stroke)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1={half} y1={padding} x2={half} y2={size - padding} stroke="var(--chart-stroke)" strokeWidth="1" strokeDasharray="4 4" />

        {[0.25, 0.5, 0.75].map((r) => (
          <circle
            key={r} cx={half} cy={half} r={plotRadius * r}
            fill="none" stroke="var(--chart-grid)" strokeWidth="0.5" strokeDasharray="2 4"
          />
        ))}

        {(Object.entries(TYPE_META) as [TypeKey, typeof TYPE_META[TypeKey]][]).map(([type, meta]) => {
          const score = displayScores ? displayScores[type] : 0;
          const labelX = half + meta.qx * (plotRadius * 0.65);
          const labelY = half - meta.qy * (plotRadius * 0.65);
          const cornerX = half + meta.qx * plotRadius * 0.92;
          const cornerY = half - meta.qy * plotRadius * 0.92;
          const markerSize = 4 + (score / 100) * 8;

          return (
            <g key={type}>
              <circle cx={cornerX} cy={cornerY} r={markerSize + 6} fill={meta.color} opacity={0.08 + (score / 100) * 0.12} />
              <circle cx={cornerX} cy={cornerY} r={markerSize} fill={meta.color} opacity={0.7 + (score / 100) * 0.3} />
              <text x={labelX} y={labelY - 8} textAnchor="middle" fill={meta.color} fontSize="12" fontWeight="700" opacity="0.9">
                {meta.label}
              </text>
              {displayScores && (
                <text x={labelX} y={labelY + 8} textAnchor="middle" fill={meta.color} fontSize="11" fontWeight="500" opacity="0.7" data-testid={`text-score-${type}`}>
                  {Math.round(score)}%
                </text>
              )}
            </g>
          );
        })}

        {people.map((person) => {
          const pos = scoresToXY(person.scores);
          const cx = half + pos.x * plotRadius * 0.85;
          const cy = half - pos.y * plotRadius * 0.85;
          const dom = getDominantType(person.scores);
          const color = TYPE_META[dom].color;
          const isSelected = selected?.id === person.id;

          return (
            <g
              key={person.id}
              className="cursor-pointer"
              onClick={() => handleSelect(person.id)}
              data-testid={`dot-${person.isUser ? "user" : person.name.replace(/\s+/g, "-").toLowerCase()}`}
            >
              {isSelected && (
                <line
                  x1={half} y1={half} x2={cx} y2={cy}
                  stroke={color} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.3"
                />
              )}

              {isSelected && (
                <circle cx={cx} cy={cy} r="20" fill={color} opacity="0.1">
                  <animate attributeName="r" values="20;24;20" dur="2.5s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.1;0.05;0.1" dur="2.5s" repeatCount="indefinite" />
                </circle>
              )}

              <circle
                cx={cx} cy={cy}
                r={isSelected ? 9 : 6}
                fill={color}
                stroke={isSelected ? color : "none"}
                strokeWidth={isSelected ? 2.5 : 0}
                opacity={isSelected ? 1 : 0.8}
              />

              <text
                x={cx} y={cy - (isSelected ? 18 : 12)}
                textAnchor="middle"
                fill={isSelected ? "hsl(var(--foreground))" : "var(--chart-text-light)"}
                fontSize={isSelected ? "11" : "9"}
                fontWeight={isSelected ? "700" : "500"}
              >
                {person.name}
              </text>
            </g>
          );
        })}

        
      </svg>

      {people.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2" data-testid="map-legend">
          {people.map((person) => {
            const dom = getDominantType(person.scores);
            const color = TYPE_META[dom].color;
            const isSelected = selected?.id === person.id;
            return (
              <button
                key={person.id}
                onClick={() => handleSelect(person.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs transition-all border ${
                  isSelected
                    ? "border-border bg-card text-foreground font-semibold"
                    : "border-transparent text-muted-foreground hover-elevate"
                }`}
                data-testid={`legend-${person.isUser ? "user" : person.name.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color, border: person.isUser ? `2px solid ${color}` : "none" }}
                />
                {person.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
