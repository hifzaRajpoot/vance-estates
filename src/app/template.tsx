"use client";

import React from "react";
import { motion } from "framer-motion";
import { MODERN_SPRING } from "@/components/MotionPrimitives";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.01 }}
      animate={{ opacity: 1 }}
      transition={{ ...MODERN_SPRING, duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}
