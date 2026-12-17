"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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

interface NormalizedSkill {
  id: string;
  name: string;
  category: string;
  level: string | null;
}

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

function getSkillTelemetry(name: string, category: string, level: string | null) {
  const n = name.toLowerCase();
  if (n.includes("vlsi")) {
    return {
      spec: "CMOS logic architecture, ASIC design flow, and transistor-level timing closure.",
      tags: ["CMOS", "Timing", "ASIC Flow"],
      highlightLabel: "Static Timing",
      highlightDetail: "Setup & hold slack verified across standard corners (+0.42 ns WNS).",
    };
  }
  if (n.includes("verilog")) {
    return {
      spec: "Synthesizable RTL modules, finite-state machines, and self-checking testbenches.",
      tags: ["RTL", "FSM", "Testbench"],
      highlightLabel: "RTL Simulation",
      highlightDetail: "Cycle-accurate functional verification with deterministic state coverage.",
    };
  }
  if (n.includes("fpga")) {
    return {
      spec: "LUT and BRAM resource mapping, XDC constraints, and hardware bitstream bring-up.",
      tags: ["LUTs", "Bitstream", "Constraints"],
      highlightLabel: "Hardware Bring-Up",
      highlightDetail: "Clean place-and-route closure targeting Spartan & Artix-series fabrics.",
    };
  }
  if (n.includes("digital")) {
    return {
      spec: "Combinational and sequential logic design, clock domains, and state optimization.",
      tags: ["Logic Gates", "Clocking", "Counters"],
      highlightLabel: "Clock Architecture",
      highlightDetail: "Synchronous pipeline design validated up to 165 MHz core frequency.",
    };
  }
  if (n.includes("verification")) {
    return {
      spec: "Functional simulation, assertion checks, and waveform-driven corner-case debug.",
      tags: ["Assertions", "Coverage", "Waveforms"],
      highlightLabel: "Test Coverage",
      highlightDetail: "Structured stimulus benches catching timing glitches before synthesis.",
    };
  }
  if (n.includes("pcb")) {
    return {
      spec: "Multi-layer schematic capture, trace routing, and electrical DRC sign-off.",
      tags: ["Routing", "Impedance", "Gerbers"],
      highlightLabel: "Board Layout",
      highlightDetail: "Clean power integrity, ground planes, and zero-error DRC verification.",
    };
  }
  if (n.includes("microcontroller")) {
    return {
      spec: "Bare-metal peripheral drivers across timers, interrupts, UART, SPI, and I2C.",
      tags: ["Interrupts", "Timers", "SPI / I2C"],
      highlightLabel: "Low-Level Control",
      highlightDetail: "Deterministic ISR latency and direct register-level peripheral configuration.",
    };
  }
  if (n.includes("embedded")) {
    return {
      spec: "Tight hardware-software co-design with real-time sensor acquisition and control.",
      tags: ["Firmware", "RTOS", "Sensors"],
      highlightLabel: "System Bring-Up",
      highlightDetail: "End-to-end integration from microcontroller pins to host telemetry.",
    };
  }
  if (n.includes("arduino")) {
    return {
      spec: "Rapid sensor interfacing, PWM actuation, and fast proof-of-concept prototyping.",
      tags: ["PWM", "Sensors", "Serial"],
      highlightLabel: "Rapid Prototyping",
      highlightDetail: "Fast hardware validation loops bridging analog inputs to digital logic.",
    };
  }
  if (n.includes("vivado")) {
    return {
      spec: "Xilinx RTL synthesis, static timing analysis, IP integration, and bitstream generation.",
      tags: ["Synthesis", "XDC", "ILA Debug"],
      highlightLabel: "AMD / Xilinx Flow",
      highlightDetail: "Complete RTL-to-bitstream implementation with on-chip logic probing.",
    };
  }
  if (n.includes("matlab")) {
    return {
      spec: "Signal processing models, filter response validation, and numerical matrix compute.",
      tags: ["DSP", "FFT", "Modeling"],
      highlightLabel: "DSP Validation",
      highlightDetail: "Golden-reference math models driving fixed-point hardware architectures.",
    };
  }
  if (n.includes("kicad")) {
    return {
      spec: "Custom schematic symbols, PCB footprint layout, and fabrication-ready Gerbers.",
      tags: ["Schematics", "Footprints", "BOM"],
      highlightLabel: "EDA Capture",
      highlightDetail: "Production multi-layer Gerber and drill packages ready for fabrication.",
    };
  }
  if (n.includes("spice")) {
    return {
      spec: "Transient, DC bias, and AC frequency simulation for analog and mixed-signal circuits.",
      tags: ["Transient", "AC Sweep", "Analog"],
      highlightLabel: "Circuit Analysis",
      highlightDetail: "Bandwidth, phase margin, and thermal stability verified pre-layout.",
    };
  }
  if (n.includes("python")) {
    return {
      spec: "Automation tooling, engineering data pipelines, and hardware verification scripts.",
      tags: ["Automation", "Scripting", "Tooling"],
      highlightLabel: "Test Automation",
      highlightDetail: "Clean Python scripts accelerating simulation checks and log analysis.",
    };
  }
  if (n === "c" || n.startsWith("c ")) {
    return {
      spec: "Deterministic systems programming, bitwise register control, and embedded drivers.",
      tags: ["Bare-Metal", "Memory", "Bitwise"],
      highlightLabel: "Systems Foundation",
      highlightDetail: "Compact, zero-overhead C code tailored for constrained targets.",
    };
  }
  if (n.includes("java")) {
    return {
      spec: "Object-oriented architecture, data structures, and clean modular software design.",
      tags: ["OOP", "Modular", "Algorithms"],
      highlightLabel: "Software Design",
      highlightDetail: "Structured class hierarchies and maintainable application logic.",
    };
  }

  return {
    spec: level
      ? `${category} specialization (${level} proficiency) integrated across core projects.`
      : `Applied ${category.toLowerCase()} capability across hardware and software workflows.`,
    tags: [category.split(" ")[0] || "Core", level || "Engineering", "Systems"],
    highlightLabel: category,
    highlightDetail: "Continuously applied across laboratory validation and system builds.",
  };
}

export default function Skills({ skills }: { skills?: Skill[] }) {
  const { groupedSkills, categories, allSkills } = useMemo(() => {
    const groups: Record<string, NormalizedSkill[]> = {};

    if (skills && skills.length > 0) {
      for (const s of skills) {
        const cat = s.category || "General";
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push({
          id: s.id,
          name: s.name,
          category: cat,
          level: s.level ?? null,
        });
      }
    } else {
      for (const [cat, names] of Object.entries(DEFAULT_SKILL_GROUPS)) {
        groups[cat] = names.map((name, i) => ({
          id: `${cat}-${i}`,
          name,
          category: cat,
          level: null,
        }));
      }
    }

    const cats = Object.keys(groups);
    const flat = cats.flatMap((cat) => groups[cat]);
    return { groupedSkills: groups, categories: cats, allSkills: flat };
  }, [skills]);

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  if (categories.length === 0) return null;

  const visibleSkills =
    activeCategory === "All"
      ? allSkills
      : groupedSkills[activeCategory] || allSkills;

  const activeSkill: NormalizedSkill =
    allSkills.find((s) => s.id === selectedSkillId) ||
    visibleSkills[0] ||
    allSkills[0];

  const ActiveLogo = getSkillLogo(activeSkill.name);
  const activeTelemetry = getSkillTelemetry(
    activeSkill.name,
    activeSkill.category,
    activeSkill.level
  );

  // Fill remaining orphan columns cleanly on desktop 4-column grid
  const desktopRemainder = visibleSkills.length % 4;
  const specTileSpanClass =
    desktopRemainder === 2
      ? styles.specSpan2
      : desktopRemainder === 1
        ? styles.specSpan3
        : styles.specSpanFull;

  const orbitPool = allSkills
    .filter((s) => getSkillLogo(s.name) !== null)
    .slice(0, 10);
  const innerOrbit = orbitPool.slice(0, 4);
  const outerOrbit = orbitPool.slice(4, 10);

  const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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
          <div className={styles.eyebrow}>Technical Capabilities</div>
          <h2 className={styles.heading}>Engineered from silicon up.</h2>
          <p className={styles.headerDesc}>
            Explore RTL design, FPGA bring-up, embedded firmware, and systems software in an interactive architecture overview.
          </p>
        </motion.div>

        {/* Top Full-Width Apple Silicon Core Ecosystem Bento */}
        <motion.div
          className={`${styles.appleCard} ${styles.orbitBentoCard}`}
          initial={APPLE_CARD_INITIAL}
          whileInView={APPLE_CARD_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={appleCardTransition(0)}
          onPointerMove={handleSpotlightMove}
        >
          <div className={styles.orbitLeftInfo}>
            <div className={styles.categoryOverline}>Core Ecosystem</div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSkill.id}
                className={styles.activeInspectionBox}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: APPLE_EASE }}
              >
                <div className={styles.activeSkillHeader}>
                  <div className={styles.activeLogoFrame}>
                    {ActiveLogo ? (
                      <ActiveLogo size={28} />
                    ) : (
                      <span className={styles.fallbackGlyph}>◈</span>
                    )}
                  </div>
                  <div>
                    <div className={styles.activeCatLabel}>{activeSkill.category}</div>
                    <h3 className={styles.activeSkillName}>{activeSkill.name}</h3>
                  </div>
                </div>
                <p className={styles.activeSkillSpec}>{activeTelemetry.spec}</p>
                <div className={styles.capabilityChips}>
                  {activeTelemetry.tags.map((chip) => (
                    <span key={chip} className={styles.capabilityChip}>
                      {chip}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className={styles.metricStrip}>
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>{allSkills.length}</span>
                <span className={styles.metricLabel}>Capabilities</span>
              </div>
              <div className={styles.metricDivider} />
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>{categories.length}</span>
                <span className={styles.metricLabel}>Disciplines</span>
              </div>
              <div className={styles.metricDivider} />
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>RTL → SW</span>
                <span className={styles.metricLabel}>Architecture</span>
              </div>
            </div>
          </div>

          {/* Right Multi-Ring Apple Silicon Orbit */}
          <div className={styles.orbitStage} aria-label="Interactive skill ecosystem">
            <div className={styles.orbitGlow} />
            <div className={`${styles.orbitRing} ${styles.orbitRingOuter}`} />
            <div className={`${styles.orbitRing} ${styles.orbitRingMid}`} />
            <div className={`${styles.orbitRing} ${styles.orbitRingInner}`} />

            <button
              type="button"
              className={styles.orbitCoreHub}
              onClick={() => {
                setActiveCategory("All");
                setSelectedSkillId(allSkills[0]?.id ?? null);
              }}
              title="Show all domains"
            >
              <span className={styles.coreDieLabel}>ECE</span>
              <span className={styles.coreDieSub}>Silicon</span>
            </button>

            <div className={styles.orbitSpinnerInner}>
              {innerOrbit.map((skill, idx) => {
                const Logo = getSkillLogo(skill.name);
                const angle = (idx / innerOrbit.length) * 360;
                const isActive = activeSkill.id === skill.id;
                return (
                  <div
                    key={skill.id}
                    className={styles.orbitArm}
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <button
                      type="button"
                      className={`${styles.orbitNode} ${styles.orbitNodeInner} ${
                        isActive ? styles.orbitNodeActive : ""
                      }`}
                      style={{ "--node-angle": `-${angle}deg` } as React.CSSProperties}
                      onMouseEnter={() => setSelectedSkillId(skill.id)}
                      onFocus={() => setSelectedSkillId(skill.id)}
                      onClick={() => setSelectedSkillId(skill.id)}
                      aria-label={`Inspect ${skill.name}`}
                      title={skill.name}
                    >
                      <span className={styles.orbitCounterSpinInner}>
                        {Logo ? <Logo size={19} /> : skill.name.slice(0, 2)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className={styles.orbitSpinnerOuter}>
              {outerOrbit.map((skill, idx) => {
                const Logo = getSkillLogo(skill.name);
                const angle = (idx / outerOrbit.length) * 360 + 22;
                const isActive = activeSkill.id === skill.id;
                return (
                  <div
                    key={skill.id}
                    className={styles.orbitArmOuter}
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <button
                      type="button"
                      className={`${styles.orbitNode} ${styles.orbitNodeOuter} ${
                        isActive ? styles.orbitNodeActive : ""
                      }`}
                      style={{ "--node-angle": `-${angle}deg` } as React.CSSProperties}
                      onMouseEnter={() => setSelectedSkillId(skill.id)}
                      onFocus={() => setSelectedSkillId(skill.id)}
                      onClick={() => setSelectedSkillId(skill.id)}
                      aria-label={`Inspect ${skill.name}`}
                      title={skill.name}
                    >
                      <span className={styles.orbitCounterSpinOuter}>
                        {Logo ? <Logo size={20} /> : skill.name.slice(0, 2)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Bottom Full-Width Apple Spec Stack Bento */}
        <motion.div
          className={`${styles.appleCard} ${styles.matrixBentoCard}`}
          initial={APPLE_CARD_INITIAL}
          whileInView={APPLE_CARD_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={appleCardTransition(2)}
        >
          <div className={styles.matrixHeader}>
            <div className={styles.matrixTitleGroup}>
              <h3 className={styles.matrixHeading}>Technical Stack</h3>
              <span className={styles.matrixCountBadge}>
                {visibleSkills.length} {visibleSkills.length === 1 ? "Skill" : "Skills"}
              </span>
            </div>

            <div className={styles.filterTabs} role="tablist" aria-label="Filter skills by domain">
              {["All", ...categories].map((cat) => {
                const isSelected = activeCategory === cat;
                const count =
                  cat === "All" ? allSkills.length : groupedSkills[cat]?.length || 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveCategory(cat);
                      const firstInCat =
                        cat === "All" ? allSkills[0] : groupedSkills[cat]?.[0];
                      if (firstInCat) setSelectedSkillId(firstInCat.id);
                    }}
                    className={`${styles.filterTab} ${
                      isSelected ? styles.filterTabActive : ""
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="skillsAppleSegment"
                        className={styles.filterTabPillBg}
                        transition={{ type: "spring", stiffness: 440, damping: 34 }}
                      />
                    )}
                    <span className={styles.filterTabLabel}>{cat}</span>
                    <span className={styles.filterTabCount}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className={styles.stackGrid}>
            {visibleSkills.map((skill) => {
              const Logo = getSkillLogo(skill.name);
              const isSelected = activeSkill.id === skill.id;
              return (
                <motion.button
                  key={skill.id}
                  layout
                  type="button"
                  onPointerMove={handleSpotlightMove}
                  onMouseEnter={() => setSelectedSkillId(skill.id)}
                  onFocus={() => setSelectedSkillId(skill.id)}
                  onClick={() => setSelectedSkillId(skill.id)}
                  className={`${styles.stackTile} ${
                    isSelected ? styles.stackTileActive : ""
                  }`}
                  whileHover={{ y: -2, transition: { duration: 0.24, ease: APPLE_EASE } }}
                  whileTap={{ scale: 0.985 }}
                >
                  <div className={styles.tileSpotlightGlow} aria-hidden="true" />

                  <div className={styles.tileTopRow}>
                    <div className={styles.tileIconBox}>
                      {Logo ? (
                        <Logo size={26} />
                      ) : (
                        <span className={styles.tileFallbackGlyph}>◈</span>
                      )}
                    </div>
                  </div>

                  <div className={styles.tileBody}>
                    <div className={styles.tileName}>{skill.name}</div>
                    <div className={styles.tileMeta}>
                      {skill.level ? skill.level : skill.category}
                    </div>
                  </div>
                </motion.button>
              );
            })}

            {/* Apple-Style Engineering Spotlight Card (eliminates trailing empty grid gaps cleanly) */}
            <div className={`${styles.specFeatureCard} ${specTileSpanClass}`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSkill.id}
                  className={styles.specFeatureInner}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: APPLE_EASE }}
                >
                  <div className={styles.specFeatureTop}>
                    <span className={styles.specOverline}>{activeTelemetry.highlightLabel}</span>
                    <span className={styles.specVerifiedPill}>Active Focus</span>
                  </div>
                  <div className={styles.specFeatureTitle}>{activeSkill.name}</div>
                  <p className={styles.specFeatureDesc}>{activeTelemetry.highlightDetail}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          <div className={styles.matrixFooter}>
            <div className={styles.footerReadout}>
              <span className={styles.promptPrefix}>{activeSkill.name}</span>
              <span className={styles.promptSep} aria-hidden="true">·</span>
              <span className={styles.promptSpec}>{activeTelemetry.spec}</span>
            </div>

            <div className={styles.waveformMonitor} aria-hidden="true">
              <span className={styles.waveformTag}>100 MHz</span>
              <svg
                className={styles.waveformSvg}
                viewBox="0 0 96 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M0 13 H12 V5 H24 V13 H36 V5 H48 V13 H60 V5 H72 V13 H84 V5 H96"
                  className={styles.waveformTrack}
                />
                <path
                  d="M0 13 H12 V5 H24 V13 H36 V5 H48 V13 H60 V5 H72 V13 H84 V5 H96"
                  className={styles.waveformPulse}
                />
              </svg>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
