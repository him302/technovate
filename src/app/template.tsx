"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Page transition: every route remounts this template, so each page arrives
 * with a quick sprayed lift-in. The home page opts out — it runs its own
 * cinematic, and a transformed wrapper would trap its fixed overlays.
 * MotionConfig in the shell disables this for reduced-motion users.
 */
export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0, transitionEnd: { transform: "none" } }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
