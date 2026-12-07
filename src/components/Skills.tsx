"use client";

import { motion } from "framer-motion";
import styles from "./Skills.module.css";
import type { Skill } from "@/lib/supabase/types";
import {
  APPLE_EASE,
  APPLE_VIEWPORT,
  APPLE_HEADER_INITIAL,
  APPLE_HEADER_ANIMATE,
  APPLE_HEADER_TRANSITION,
  APPLE_CARD_INITIAL,
  APPLE_CARD_ANIMATE,
  appleCardTransition,
} from "@/lib/apple-motion";
import {
  PythonLogo,
  CLogo,
  JavaLogo,
  VerilogLogo,
  VLSILogo,
  DigitalElectronicsLogo,
  FPGALogo,
  MatlabLogo,
  VivadoLogo,
  KiCadLogo,
  LTspiceLogo,
  ArduinoLogo,
  MicrocontrollerLogo,
  PCBDesignLogo,
  EmbeddedSystemsLogo,
} from "./TechLogos";

// Helper to match skill names with official SVG tech logos
function getSkillLogo(name: string) {
  const n = name.toLowerCase();
  if (n.includes("verilog")) return VerilogLogo;
  if (n.includes("vlsi")) return VLSILogo;
  if (n.includes("fpga")) return FPGALogo;
  if (n.includes("digital")) return DigitalElectronicsLogo;
  if (n.includes("microcontroller")) return MicrocontrollerLogo;
  if (n.includes("embedded")) return EmbeddedSystemsLogo;
  if (n.includes("verification")) return VLSILogo;
  if (n.includes("pcb")) return PCBDesignLogo;
  if (n.includes("arduino")) return ArduinoLogo;
  if (n.includes("matlab")) return MatlabLogo;
  if (n.includes("vivado")) return VivadoLogo;
  if (n.includes("kicad")) return KiCadLogo;
  if (n.includes("spice")) return LTspiceLogo;
  if (n.includes("python")) return PythonLogo;
  if (n === "c" || n.startsWith("c ") || n.includes(" c ")) return CLogo;
  if (n.includes("java")) return JavaLogo;
  return null;
}

// Canonical fallback data when database has no records
const DEFAULT_SKILL_GROUPS: Record<string, string[]> = {
  "Hardware & VLSI": [
    "VLSI Design",
    "Verilog / SystemVerilog",
    "FPGA Development",
    "Digital Electronics",
    "Hardware Verification",
  ],
  "Embedded Systems": [
    "Microcontrollers",
    "Embedded Systems",
    "PCB Design",
    "Arduino",
  ],
  "Tools & Software": [
    "Xilinx Vivado",
    "MATLAB",
    "KiCad",
    "LTSpice",
  ],
  "Programming": [
    "Python",
    "C",
    "Java",
  ],
};

export default function Skills({ skills }: { skills?: Skill[] }) {
  // Group skills by category from database, or use default groups
  let groupedSkills: Record<string, Array<{ id: string; name: string }>> = {};

  if (skills && skills.length > 0) {
    groupedSkills = skills.reduce((acc, skill) => {
      const category = skill.category || "General";
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push({ id: skill.id, name: skill.name });
      return acc;
    }, {} as Record<string, Array<{ id: string; name: string }>>);
  } else {
    groupedSkills = Object.entries(DEFAULT_SKILL_GROUPS).reduce(
      (acc, [category, skillNames]) => {
        acc[category] = skillNames.map((name, i) => ({
          id: `${category}-${i}`,
          name,
        }));
        return acc;
      },
      {} as Record<string, Array<{ id: string; name: string }>>
    );
  }

  const categories = Object.keys(groupedSkills);

  if (categories.length === 0) return null;

  return (
    <section id="skills" className={styles.skillsSection}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={APPLE_HEADER_INITIAL}
          whileInView={APPLE_HEADER_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={APPLE_HEADER_TRANSITION}
        >
          <div className={styles.subtitle}>// Technical Expertise</div>
          <h2 className={styles.heading}>Technical Skills.</h2>
        </motion.div>

        <div className={styles.grid}>
          {categories.map((category, idx) => (
            <motion.div
              key={category}
              className={styles.card}
              initial={APPLE_CARD_INITIAL}
              whileInView={APPLE_CARD_ANIMATE}
              viewport={APPLE_VIEWPORT}
              transition={appleCardTransition(idx)}
              whileHover={{ y: -5, scale: 1.012, transition: { duration: 0.35, ease: APPLE_EASE } }}
            >
              <div className={styles.cardTitle}>
                <span>{category}</span>
                <span className={styles.categoryTag}>
                  {groupedSkills[category].length} {groupedSkills[category].length === 1 ? "Skill" : "Skills"}
                </span>
              </div>
              <ul className={styles.list}>
                {groupedSkills[category].map((skill, sIdx) => {
                  const Logo = getSkillLogo(skill.name);
                  return (
                    <motion.li
                      key={skill.id}
                      className={styles.listItem}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={APPLE_VIEWPORT}
                      transition={{ duration: 0.45, delay: Math.min(idx * 0.08 + sIdx * 0.04, 0.45), ease: APPLE_EASE }}
                      whileHover={{ x: 4, transition: { duration: 0.25, ease: APPLE_EASE } }}
                    >
                      {Logo ? (
                        <span className={styles.iconWrap}>
                          <Logo size={18} />
                        </span>
                      ) : (
                        <span className={styles.bullet} />
                      )}
                      <span>{skill.name}</span>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
