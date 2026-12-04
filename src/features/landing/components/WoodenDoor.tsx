import styles from './WoodenDoor.module.css';

/** The department's front door: plank door in a stone frame, with a brass plaque and a wreath. */
export function WoodenDoor() {
  return (
    <svg className={styles.door} viewBox="0 0 240 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="door-plank" x1="0" x2="1">
          <stop offset="0" stopColor="#7a4a26" />
          <stop offset="0.5" stopColor="#8c5a31" />
          <stop offset="1" stopColor="#6e4220" />
        </linearGradient>
      </defs>

      {/* Planks (the frame is drawn by the surrounding doorway) */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={i * 48} y="0" width="48" height="360" fill="url(#door-plank)" />
          <rect x={i * 48} y="0" width="2" height="360" fill="#3e2412" opacity="0.7" />
          <path
            d={`M${i * 48 + 14} ${40 + i * 23} q 6 30 -2 60 M${i * 48 + 32} ${190 - i * 17} q -5 40 3 80`}
            fill="none"
            stroke="#4f2e16"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </g>
      ))}

      {/* Iron straps and rivets */}
      {[56, 300].map((y) => (
        <g key={y}>
          <rect x="0" y={y} width="170" height="12" rx="2" fill="#2b2622" />
          {[14, 60, 108, 154].map((x) => (
            <circle key={x} cx={x} cy={y + 6} r="2.4" fill="#57504a" />
          ))}
        </g>
      ))}

      {/* Wreath */}
      <g transform="translate(120 128)">
        <circle r="30" fill="none" stroke="#1f4d3a" strokeWidth="13" />
        <circle r="30" fill="none" stroke="#2f6b50" strokeWidth="5" strokeDasharray="4 7" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={30 * Math.cos((a * Math.PI) / 180)} cy={30 * Math.sin((a * Math.PI) / 180)} r="3.4" fill="#b3282d" />
        ))}
        <path d="M-9 26 L0 36 L9 26 L4 46 L0 38 L-4 46 Z" fill="#b3282d" />
      </g>

      {/* Brass plaque */}
      <g transform="translate(120 210)">
        <rect x="-62" y="-17" width="124" height="34" rx="3" fill="#b48a3c" stroke="#7d5f26" strokeWidth="1.5" />
        <rect x="-58" y="-13" width="116" height="26" rx="2" fill="none" stroke="#e2c27a" strokeWidth="0.8" opacity="0.7" />
        <text y="-2" className={styles.plaque}>DEPT. OF</text>
        <text y="9" className={styles.plaque}>UNCLAIMED GOODS</text>
      </g>

      {/* Knob and keyhole */}
      <circle cx="206" cy="232" r="9" fill="#b48a3c" stroke="#7d5f26" strokeWidth="1.5" />
      <circle cx="203" cy="229" r="3" fill="#e2c27a" opacity="0.8" />
      <path d="M206 252 a3 3 0 1 1 0.01 0 L208 262 L204 262 Z" fill="#2b2622" />

      {/* Letterbox */}
      <rect x="92" y="252" width="56" height="9" rx="2" fill="#2b2622" stroke="#b48a3c" strokeWidth="2" />
    </svg>
  );
}
