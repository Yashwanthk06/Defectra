import {
  motion,
  useReducedMotion,
} from "motion/react";

export default function InspectionRadar() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[380px]">

      {/* Ambient illumination */}
      <div className="pointer-events-none absolute inset-[15%] rounded-full bg-cyan-400/[0.06] blur-[70px]" />

      <svg
        viewBox="0 0 400 400"
        className="relative h-full w-full"
        aria-hidden="true"
      >

        <defs>

          <radialGradient id="radar-background">
            <stop
              offset="0%"
              stopColor="#00e5ff"
              stopOpacity="0.07"
            />
            <stop
              offset="100%"
              stopColor="#00e5ff"
              stopOpacity="0"
            />
          </radialGradient>

          <linearGradient
            id="radar-sweep"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#00e5ff"
              stopOpacity="0"
            />
            <stop
              offset="100%"
              stopColor="#00e5ff"
              stopOpacity="0.24"
            />
          </linearGradient>

        </defs>

        {/* Radar background */}
        <circle
          cx="200"
          cy="200"
          r="178"
          fill="url(#radar-background)"
        />

        {/* Concentric rings */}
        {[45, 85, 125, 165, 178].map((radius) => (

          <circle
            key={radius}
            cx="200"
            cy="200"
            r={radius}
            fill="none"
            stroke="#22d3ee"
            strokeOpacity={radius === 178 ? 0.35 : 0.12}
            strokeWidth="1"
            strokeDasharray={
              radius === 178 ? "3 7" : undefined
            }
          />

        ))}

        {/* Radial coordinate lines */}
        {Array.from({ length: 12 }).map((_, index) => {
          const angle = (index * Math.PI) / 6;

          return (
            <line
              key={index}
              x1="200"
              y1="200"
              x2={200 + Math.cos(angle) * 165}
              y2={200 + Math.sin(angle) * 165}
              stroke="#22d3ee"
              strokeOpacity="0.08"
            />
          );
        })}

        {/* Outer rotating ring */}
        <motion.g
          animate={
            reducedMotion ? {} : { rotate: 360 }
          }
          transition={{
            duration: 45,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            transformOrigin: "200px 200px",
          }}
        >

          {Array.from({ length: 72 }).map((_, index) => {
            const angle =
              (index * Math.PI * 2) / 72;

            const inner =
              index % 6 === 0 ? 182 : 187;

            return (
              <line
                key={index}
                x1={200 + Math.cos(angle) * inner}
                y1={200 + Math.sin(angle) * inner}
                x2={200 + Math.cos(angle) * 193}
                y2={200 + Math.sin(angle) * 193}
                stroke="#22d3ee"
                strokeOpacity={
                  index % 6 === 0 ? 0.65 : 0.2
                }
              />
            );
          })}

        </motion.g>

        {/* Rotating scanning sweep */}
        <motion.g
          animate={
            reducedMotion ? {} : { rotate: 360 }
          }
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            transformOrigin: "200px 200px",
          }}
        >

          <path
            d="M200 200 L200 35 A165 165 0 0 1 365 200 Z"
            fill="url(#radar-sweep)"
          />

          <line
            x1="200"
            y1="200"
            x2="365"
            y2="200"
            stroke="#22d3ee"
            strokeWidth="1.5"
            strokeOpacity="0.85"
          />

        </motion.g>

        {/* Central product silhouette */}
        <g
          fill="#0b2635"
          stroke="#67e8f9"
          strokeWidth="1.6"
        >

          <rect
            x="184"
            y="115"
            width="32"
            height="20"
            rx="4"
          />

          <path
            d="M184 135 L184 153
               Q184 163 170 174
               Q163 180 163 195
               L163 264
               Q163 277 176 277
               L224 277
               Q237 277 237 264
               L237 195
               Q237 180 230 174
               Q216 163 216 153
               L216 135 Z"
          />

          <rect
            x="164"
            y="208"
            width="72"
            height="35"
            fill="#22d3ee"
            fillOpacity="0.08"
            strokeOpacity="0.3"
          />

        </g>

        {/* Inspection target corners */}
        <g
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2"
        >

          <path d="M145 160 V140 H165" />
          <path d="M235 140 H255 V160" />
          <path d="M145 250 V270 H165" />
          <path d="M235 270 H255 V250" />

        </g>

        {/* Illustrative anomaly markers */}
        {[
          { x: 218, y: 250 },
          { x: 174, y: 190 },
        ].map((point, index) => (

          <g key={index}>

            <motion.circle
              cx={point.x}
              cy={point.y}
              r="10"
              fill="none"
              stroke="#f59e0b"
              animate={
                reducedMotion
                  ? {}
                  : {
                      opacity: [0.8, 0.1, 0.8],
                      r: [7, 16, 7],
                    }
              }
              transition={{
                duration: 2.5,
                repeat: Infinity,
                delay: index * 0.6,
              }}
            />

            <circle
              cx={point.x}
              cy={point.y}
              r="3"
              fill="#fbbf24"
            />

          </g>

        ))}

        {/* Product scanning line */}
        <motion.line
          x1="150"
          x2="250"
          y1="150"
          y2="150"
          stroke="#67e8f9"
          strokeWidth="1.5"
          animate={
            reducedMotion
              ? {}
              : {
                  y1: [150, 270, 150],
                  y2: [150, 270, 150],
                }
          }
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <text
          x="200"
          y="70"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9"
          letterSpacing="3"
        >
          VISION SYSTEM
        </text>

        <text
          x="200"
          y="320"
          textAnchor="middle"
          fill="#67e8f9"
          fontSize="10"
          letterSpacing="3"
        >
          SCAN VISUALIZATION
        </text>

      </svg>

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#09131e] px-4 py-2 font-mono text-[9px] tracking-[0.18em] text-slate-400">

        ILLUSTRATIVE SCAN

      </div>

    </div>
  );
}