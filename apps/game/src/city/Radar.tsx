import { center, span, stop, type City } from "./engine";
import { lands } from "./atlas";
import { workshops } from "./workshops";
export function Radar({ f, earned }: { f: City; earned: string[] }) {
  const p = center(f.zone);
  const X = (x: number) => 80 + (154 * (x - p.x)) / span;
  const Y = (y: number) => 55 + (102 * (y - p.y)) / span;
  const land = lands[f.zone];
  return (
    <svg viewBox="0 0 160 110" aria-hidden>
      <defs>
        <linearGradient id="ground">
          <stop stopColor={land[4]} />
          <stop offset=".5" stopColor={land[5]} />
          <stop offset="1" stopColor={land[6]} />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="156"
        height="106"
        fill="url(#ground)"
        rx="7"
        opacity=".77"
      />
      <path
        d="M3 55H157 M80 3V108 M29 3V108 M131 3V108"
        stroke="#ffe3ad"
        opacity=".7"
        strokeWidth="2"
      />
      {workshops[f.zone].map((s, k) => {
        const x = X(stop(f.zone, k).x);
        return (
          <g key={s.id}>
            <path d={`M${x} 52v-14`} stroke="white" />
            <circle
              cx={x}
              cy="34"
              r="6"
              fill={earned.includes(s.id) ? "#86ffbf" : "#fff4dd"}
              stroke="#1e2944"
              strokeWidth="2"
            />
          </g>
        );
      })}
      {f.actors
        .filter((a) => a.idx === f.zone && !f.marks.has(a.mark))
        .map((a) => (
          <circle
            key={a.mark}
            cx={X(a.x)}
            cy={Y(a.y)}
            r={a.road < 0 ? 4.6 : 3.4}
            stroke="#311c33"
            fill={a.road < 0 ? "#ff715c" : "#86f9ec"}
          />
        ))}
      <circle
        cx={X(f.hero.x)}
        cy={Y(f.hero.y)}
        r="5"
        fill="#fff8a5"
        stroke="#10222d"
        strokeWidth="2"
      />
    </svg>
  );
}
