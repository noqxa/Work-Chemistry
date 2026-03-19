import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";
import type { PersonalityScores } from "@shared/schema";
import { getTypeColor } from "@/lib/scoring";

interface PersonalityRadarProps {
  scores: PersonalityScores;
  compareScores?: PersonalityScores;
  compareName?: string;
}

export function PersonalityRadar({ scores, compareScores, compareName }: PersonalityRadarProps) {
  const data = [
    { type: "Pioneer", score: scores.Pioneer, compare: compareScores?.Pioneer ?? 0 },
    { type: "Driver", score: scores.Driver, compare: compareScores?.Driver ?? 0 },
    { type: "Guardian", score: scores.Guardian, compare: compareScores?.Guardian ?? 0 },
    { type: "Integrator", score: scores.Integrator, compare: compareScores?.Integrator ?? 0 },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
        <PolarGrid stroke="var(--chart-grid)" />
        <PolarAngleAxis
          dataKey="type"
          tick={({ x, y, payload }: any) => {
            const type = payload.value as keyof PersonalityScores;
            return (
              <text
                x={x}
                y={y}
                textAnchor="middle"
                fill={getTypeColor(type)}
                fontSize={12}
                fontWeight={600}
              >
                {type}
              </text>
            );
          }}
        />
        <Radar
          name="You"
          dataKey="score"
          stroke="hsl(0, 0%, 40%)"
          fill="hsl(0, 0%, 40%)"
          fillOpacity={0.2}
          strokeWidth={2}
        />
        {compareScores && (
          <Radar
            name={compareName || "Colleague"}
            dataKey="compare"
            stroke="var(--type-driver)"
            fill="var(--type-driver)"
            fillOpacity={0.1}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        )}
      </RadarChart>
    </ResponsiveContainer>
  );
}

interface PersonalityBarsProps {
  scores: PersonalityScores;
  animated?: boolean;
}

const TYPE_DESCRIPTIONS: Record<string, string> = {
  Pioneer: "Imaginative and drawn to big ideas. Values possibilities, sparks creativity, and embraces risk to drive change.",
  Driver: "Analytical and direct. Values challenge, drives momentum through logic, and focuses on results and efficiency.",
  Integrator: "Empathetic and relationship-oriented. Values connection, builds consensus, and brings teams together through diplomacy.",
  Guardian: "Methodical and detail-oriented. Values stability, ensures quality through structure, and provides practical, reliable solutions.",
};

export function PersonalityBars({ scores, animated = true, columns = 1 }: PersonalityBarsProps & { columns?: 1 | 2 }) {
  const types = (["Pioneer", "Driver", "Integrator", "Guardian"] as const);

  return (
    <div className={columns === 2 ? "grid sm:grid-cols-2 gap-5" : "space-y-5"}>
      {types.map((type, index) => (
        <div key={type} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getTypeColor(type) }}
              />
              <span className="text-sm font-medium">{type}</span>
            </div>
            <span className="text-sm font-semibold tabular-nums" style={{ color: getTypeColor(type) }}>
              {scores[type]}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${scores[type]}%`,
                backgroundColor: getTypeColor(type),
                transitionDelay: animated ? `${index * 150}ms` : "0ms",
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed pl-5">
            {TYPE_DESCRIPTIONS[type]}
          </p>
        </div>
      ))}
    </div>
  );
}
