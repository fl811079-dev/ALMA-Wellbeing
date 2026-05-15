import { motion } from "framer-motion";

interface AvatarAlmaProps {
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}

const SIZES = {
  sm: { outer: 56, inner: 44, leaf: 22 },
  md: { outer: 96, inner: 76, leaf: 38 },
  lg: { outer: 160, inner: 128, leaf: 64 },
};

export function AvatarAlma({ size = "md", animated = true, className = "" }: AvatarAlmaProps) {
  const s = SIZES[size];
  const cx = s.outer / 2;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Outer pulse rings */}
      {animated && (
        <>
          <motion.div
            className="absolute rounded-full border border-amber-400/30"
            style={{ width: s.outer + 24, height: s.outer + 24 }}
            animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.1, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute rounded-full border border-blue-400/20"
            style={{ width: s.outer + 12, height: s.outer + 12 }}
            animate={{ scale: [1, 1.06, 1], opacity: [0.3, 0.08, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          />
        </>
      )}

      {/* Main avatar SVG */}
      <svg
        width={s.outer}
        height={s.outer}
        viewBox={`0 0 ${s.outer} ${s.outer}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Avatar de ALMA"
      >
        <defs>
          <radialGradient id="alma-bg" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="60%" stopColor="#1A56B0" />
            <stop offset="100%" stopColor="#0F3D87" />
          </radialGradient>
          <radialGradient id="alma-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4A017" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#D4A017" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="alma-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="100%" stopColor="#4ADE80" />
          </linearGradient>
          <linearGradient id="alma-ring" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4A017" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <clipPath id="alma-clip">
            <circle cx={cx} cy={cx} r={s.inner / 2} />
          </clipPath>
        </defs>

        {/* Gold ring border */}
        <circle
          cx={cx}
          cy={cx}
          r={s.outer / 2 - 1}
          stroke="url(#alma-ring)"
          strokeWidth={size === "lg" ? 3 : 2}
          fill="none"
        />

        {/* Background circle */}
        <circle cx={cx} cy={cx} r={s.inner / 2} fill="url(#alma-bg)" />

        {/* Inner glow */}
        <circle cx={cx} cy={cx} r={s.inner / 2} fill="url(#alma-glow)" />

        {/* Abstract face — serene */}
        {/* Head silhouette */}
        <ellipse
          cx={cx}
          cy={cx * 0.88}
          rx={s.leaf * 0.55}
          ry={s.leaf * 0.62}
          fill="rgba(255,255,255,0.12)"
        />

        {/* Eyes */}
        <ellipse
          cx={cx - s.leaf * 0.22}
          cy={cx * 0.76}
          rx={s.leaf * 0.08}
          ry={s.leaf * 0.1}
          fill="white"
          opacity="0.9"
        />
        <ellipse
          cx={cx + s.leaf * 0.22}
          cy={cx * 0.76}
          rx={s.leaf * 0.08}
          ry={s.leaf * 0.1}
          fill="white"
          opacity="0.9"
        />

        {/* Gentle smile */}
        <path
          d={`M ${cx - s.leaf * 0.18} ${cx * 0.96} Q ${cx} ${cx * 1.06} ${cx + s.leaf * 0.18} ${cx * 0.96}`}
          stroke="white"
          strokeWidth={size === "lg" ? 2 : 1.5}
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />

        {/* Leaf decoration — top */}
        <g opacity="0.9">
          {/* Main leaf */}
          <path
            d={`M ${cx} ${cx * 0.18} C ${cx + s.leaf * 0.3} ${cx * 0.1}, ${cx + s.leaf * 0.45} ${cx * 0.38}, ${cx} ${cx * 0.52} C ${cx - s.leaf * 0.45} ${cx * 0.38}, ${cx - s.leaf * 0.3} ${cx * 0.1}, ${cx} ${cx * 0.18}`}
            fill="url(#alma-leaf)"
            opacity="0.9"
          />
          {/* Leaf stem */}
          <line
            x1={cx}
            y1={cx * 0.18}
            x2={cx}
            y2={cx * 0.52}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={1}
          />
          {/* Small side leaf */}
          <path
            d={`M ${cx + s.leaf * 0.14} ${cx * 0.3} C ${cx + s.leaf * 0.38} ${cx * 0.22}, ${cx + s.leaf * 0.42} ${cx * 0.42}, ${cx + s.leaf * 0.14} ${cx * 0.38}`}
            fill="url(#alma-leaf)"
            opacity="0.65"
          />
        </g>

        {/* Subtle sparkle dots */}
        <circle cx={cx * 0.3} cy={cx * 1.3} r={size === "lg" ? 2 : 1} fill="#D4A017" opacity="0.5" />
        <circle cx={cx * 1.65} cy={cx * 0.6} r={size === "lg" ? 1.5 : 1} fill="#86EFAC" opacity="0.5" />
        <circle cx={cx * 0.22} cy={cx * 0.68} r={size === "lg" ? 1.5 : 1} fill="#D4A017" opacity="0.4" />
      </svg>

      {/* Online status dot */}
      <span
        className="absolute bottom-0.5 right-0.5 rounded-full bg-green-400 border-2 border-background"
        style={{
          width: size === "lg" ? 16 : size === "md" ? 12 : 8,
          height: size === "lg" ? 16 : size === "md" ? 12 : 8,
        }}
      />
    </div>
  );
}
