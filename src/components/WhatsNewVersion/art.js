import React from "react";

// Small stylised UI sketches for the card heroes, drawn after the screenshots
// on the "What's new" page. Colors come from CSS variables set in
// styles.module.css, so they follow light and dark mode.
const ink = "var(--wn-ink)";
const surface = "var(--wn-surface)";
const line = "var(--wn-line)";
const soft = "var(--wn-soft)";
const accent = "var(--wn-accent)";
const warm = "var(--wn-warm)";
const green = "var(--wn-green)";

const Bar = ({ x, y, w, fill = soft, h = 6 }) => (
  <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />
);

function Agent() {
  return (
    <>
      <rect
        x="20"
        y="14"
        width="74"
        height="20"
        rx="10"
        fill={surface}
        stroke={accent}
      />
      <text
        x="57"
        y="28"
        textAnchor="middle"
        fontSize="10"
        fontWeight="600"
        fill={accent}
      >
        Thinking…
      </text>
      <rect
        x="20"
        y="42"
        width="150"
        height="100"
        rx="10"
        fill={surface}
        stroke={accent}
        strokeWidth="2"
      />
      <circle cx="34" cy="55" r="6" fill={accent} />
      {[
        [34, 66],
        [104, 66],
        [34, 100],
        [104, 100],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect
            x={x}
            y={y}
            width="54"
            height="28"
            rx="6"
            fill="var(--wn-task)"
            stroke={ink}
            strokeWidth="1.2"
          />
          <Bar x={x + 10} y={y + 11} w={34} fill={ink} />
        </g>
      ))}
      <rect
        x="184"
        y="22"
        width="120"
        height="120"
        rx="8"
        fill={surface}
        stroke={line}
      />
      <Bar x="194" y="34" w="34" fill={ink} />
      <Bar x="236" y="34" w="22" />
      <Bar x="266" y="34" w="26" />
      <rect x="194" y="52" width="100" height="36" rx="4" fill={soft} />
      <rect x="194" y="52" width="3" height="36" fill={accent} />
      <Bar x="204" y="60" w="40" fill={ink} />
      <Bar x="204" y="72" w="76" />
      {[100, 114, 128].map((y) => (
        <g key={y}>
          <Bar x="194" y={y} w="12" />
          <Bar x="212" y={y} w="60" fill={ink} />
        </g>
      ))}
    </>
  );
}

function ProcessOs() {
  const nodes = [
    ["Discover", 20],
    ["Re-engineer", 122],
    ["Generate", 224],
  ];
  return (
    <>
      {[92, 194].map((x) => (
        <g key={x}>
          <line
            x1={x}
            y1="80"
            x2={x + 30}
            y2="80"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d={`M${x + 26} 75 L${x + 32} 80 L${x + 26} 85`}
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
          />
        </g>
      ))}
      {nodes.map(([label, x], i) => (
        <g key={label}>
          <rect
            x={x}
            y="56"
            width="76"
            height="48"
            rx="10"
            fill={surface}
            stroke={i === 2 ? accent : line}
            strokeWidth={i === 2 ? 2 : 1}
          />
          <text
            x={x + 38}
            y="84"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill={ink}
          >
            {label}
          </text>
        </g>
      ))}
      <path d="M262 22 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill={accent} />
      <rect x="20" y="124" width="280" height="8" rx="4" fill={soft} />
      <rect x="20" y="124" width="190" height="8" rx="4" fill={warm} />
    </>
  );
}

function Hub() {
  return (
    <>
      <rect
        x="20"
        y="14"
        width="280"
        height="132"
        rx="8"
        fill={surface}
        stroke={line}
      />
      <rect x="20" y="14" width="76" height="132" rx="8" fill={soft} />
      <rect
        x="28"
        y="26"
        width="60"
        height="16"
        rx="5"
        fill={surface}
        stroke={line}
      />
      {[52, 68, 84, 100].map((y) => (
        <Bar key={y} x="32" y={y} w="46" fill={line} />
      ))}
      <Bar x="108" y="28" w="70" fill={ink} h="9" />
      <rect x="244" y="24" width="48" height="18" rx="5" fill={ink} />
      {[108, 168, 228].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y="58"
            width="54"
            height="76"
            rx="6"
            fill={surface}
            stroke={line}
          />
          <Bar x={x + 8} y="68" w="30" fill={ink} />
          {i !== 2 && (
            <rect
              x={x + 8}
              y="82"
              width="26"
              height="10"
              rx="5"
              fill={green}
              opacity="0.25"
            />
          )}
          <Bar x={x + 8} y="104" w="36" />
          <Bar x={x + 8} y="116" w="24" />
        </g>
      ))}
    </>
  );
}

function Regions() {
  return (
    <>
      {[24, 196].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y="30"
            width="100"
            height="100"
            rx="10"
            fill={surface}
            stroke={line}
            strokeDasharray="4 3"
          />
          <Bar x={x + 10} y="40" w="44" fill={ink} />
          {[0, 1, 2].map((r) =>
            [0, 1].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 12 + c * 42}
                y={58 + r * 22}
                width="34"
                height="16"
                rx="4"
                fill={(r + c + i) % 2 ? accent : soft}
                opacity={(r + c + i) % 2 ? 0.85 : 1}
              />
            ))
          )}
        </g>
      ))}
      <line x1="128" y1="72" x2="192" y2="72" stroke={ink} strokeWidth="1.5" />
      <path
        d="M186 67 L192 72 L186 77"
        fill="none"
        stroke={ink}
        strokeWidth="1.5"
      />
      <line x1="128" y1="92" x2="192" y2="92" stroke={ink} strokeWidth="1.5" />
      <path
        d="M134 87 L128 92 L134 97"
        fill="none"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect
        x="132"
        y="104"
        width="56"
        height="18"
        rx="9"
        fill={green}
        opacity="0.2"
      />
      <text
        x="160"
        y="117"
        textAnchor="middle"
        fontSize="10"
        fontWeight="600"
        fill={ink}
      >
        RPO 0
      </text>
    </>
  );
}

function Tenants() {
  return (
    <>
      {[
        ["Tenant A", 20],
        ["Tenant B", 118],
        ["Tenant C", 216],
      ].map(([label, x], i) => (
        <g key={label}>
          <rect
            x={x}
            y="22"
            width="84"
            height="116"
            rx="8"
            fill={surface}
            stroke={i === 1 ? accent : line}
            strokeWidth={i === 1 ? 2 : 1}
          />
          <rect x={x} y="22" width="84" height="22" rx="8" fill={soft} />
          <text x={x + 10} y="37" fontSize="10" fontWeight="600" fill={ink}>
            {label}
          </text>
          <Bar x={x + 10} y="56" w="64" />
          <Bar x={x + 10} y="68" w="44" />
          <rect
            x={x + 10}
            y="84"
            width="64"
            height="20"
            rx="5"
            fill="none"
            stroke={line}
          />
          <Bar x={x + 18} y="92" w="28" fill={ink} />
          <circle
            cx={x + 18}
            cy="122"
            r="5"
            fill={i === 0 ? warm : i === 1 ? accent : green}
          />
          <Bar x={x + 28} y="120" w="34" />
        </g>
      ))}
    </>
  );
}

function Design() {
  return (
    <>
      <rect
        x="20"
        y="14"
        width="280"
        height="132"
        rx="8"
        fill={surface}
        stroke={line}
      />
      <rect x="20" y="14" width="280" height="20" rx="8" fill={soft} />
      <rect x="28" y="18" width="12" height="12" rx="3" fill={ink} />
      <Bar x="48" y="22" w="64" fill={line} />
      <Bar x="124" y="22" w="44" fill={line} />
      <rect x="28" y="42" width="64" height="96" rx="4" fill="none" />
      {[46, 62, 78, 94, 110].map((y, i) => (
        <g key={y}>
          {i === 1 && (
            <rect x="26" y={y - 4} width="68" height="14" rx="4" fill={soft} />
          )}
          <rect
            x="32"
            y={y}
            width="8"
            height="6"
            rx="2"
            fill={i === 1 ? ink : line}
          />
          <Bar x="46" y={y} w={36} fill={i === 1 ? ink : line} />
        </g>
      ))}
      <Bar x="108" y="46" w="56" fill={ink} h="9" />
      <rect
        x="108"
        y="66"
        width="184"
        height="72"
        rx="6"
        fill={surface}
        stroke={line}
      />
      <rect x="108" y="66" width="184" height="16" rx="6" fill={soft} />
      {[92, 106, 120].map((y) => (
        <g key={y}>
          <line x1="108" y1={y - 4} x2="292" y2={y - 4} stroke={line} />
          <Bar x="118" y={y} w="46" fill={ink} />
          <Bar x="200" y={y} w="52" />
        </g>
      ))}
      <rect x="248" y="40" width="44" height="18" rx="5" fill={ink} />
    </>
  );
}

const ART = {
  agent: Agent,
  processos: ProcessOs,
  hub: Hub,
  regions: Regions,
  tenants: Tenants,
  design: Design,
};

export default function Art({ name }) {
  const Piece = ART[name];
  return (
    <svg
      viewBox="0 0 320 160"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      {Piece && <Piece />}
    </svg>
  );
}
