import { motion } from "framer-motion";

interface AvatarAlmaProps {
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function AvatarAlma({ size = "md", animated = true }: AvatarAlmaProps) {
  const dimensions = {
    sm: 40,
    md: 56,
    lg: 80,
  };
  const px = dimensions[size];

  return (
    <div className="relative inline-block">
      <motion.div
        animate={animated ? { scale: [1, 1.03, 1] } : {}}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{ width: px, height: px, borderRadius: "50%", overflow: "hidden", border: "2px solid #D4AF37" }}
      >
        <img
          src="https://objectstorage.replit.com/v1/AUTH_fcl472332/alma-assets/copilot_image_1777859992775.jpeg"
          alt="ALMA"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
        />
      </motion.div>
      <span
        className="absolute bottom-0.5 right-0.5 rounded-full bg-green-400 border-2 border-background"
        style={{ width: size === "lg" ? 16 : 10, height: size === "lg" ? 16 : 10 }}
      />
    </div>
  );
}
