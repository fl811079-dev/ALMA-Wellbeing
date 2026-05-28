import { motion } from "framer-motion";

const ALMA_IMG =
  (import.meta.env.VITE_ALMA_AVATAR_URL as string | undefined) ??
  "https://i.ibb.co/BHQDFkcs/1000159957.jpg";

interface AvatarAlmaProps {
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function AvatarAlma({ size = "md", animated = true }: AvatarAlmaProps) {
  const dimensions = { sm: 40, md: 56, lg: 80 };
  const px = dimensions[size];
  return (
    <div className="relative inline-block">
      <motion.div
        animate={animated ? { scale: [1, 1.03, 1] } : {}}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: px,
          height: px,
          borderRadius: "50%",
          overflow: "hidden",
          border: "2px solid #C9A84C",
        }}
      >
        <img
          src={ALMA_IMG}
          alt="ALMA"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
        />
      </motion.div>
      <span
        className="absolute bottom-0.5 right-0.5 rounded-full bg-green-400 border-2 border-background"
        style={{
          width: size === "lg" ? 16 : 10,
          height: size === "lg" ? 16 : 10,
        }}
      />
    </div>
  );
}
