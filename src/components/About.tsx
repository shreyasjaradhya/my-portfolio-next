/* eslint-disable */
"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./About.module.css";
import type { Profile, Education, Experience } from "@/lib/supabase/types";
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

interface AboutProps {
  profile: Profile | null;
  education: Education[];
  experiences?: Experience[];
  projectsCount?: number;
}

export default function About({ 
  profile, 
  education,
  experiences = [],
  projectsCount = 0
}: AboutProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const portraitScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1.015, 0.985]);
  // 1. Experience Card Data (from verified Supabase data)
  const primaryExp = experiences.length > 0 ? experiences[0] : null;
  const experienceTitle = primaryExp 
    ? primaryExp.title 
    : "Hardware & VLSI";
  const experienceSubtitle = primaryExp 
    ? primaryExp.organization 
    : "Academic & Projects";

  // 2. Education Card Data (from verified Supabase data)
  const primaryEdu = education.length > 0 ? education[0] : null;
  const educationDegree = primaryEdu 
    ? `${primaryEdu.degree} Degree` 
    : "B.Tech Degree";
  const educationInstitution = primaryEdu 
    ? primaryEdu.institution 
    : "NMAM Institute of Technology";

  // 3. Projects Card Data (from verified Supabase data)
  const projectsPrimary = projectsCount > 0 
    ? `${projectsCount}+ Completed` 
    : "Engineering Projects";
  const projectsSecondary = "Hardware & Software";

  // 4. Bio Paragraphs (from verified profile data)
  const defaultBio = `I'm an Electronics and Communication Engineering student at NMAM Institute of Technology with a strong interest in VLSI design, FPGA development, digital electronics, and embedded systems. I enjoy exploring how hardware and intelligent computing work together to solve real-world engineering problems.

My technical journey involves working with Verilog, C, Python, MATLAB, and FPGA development tools such as Xilinx Vivado. Through academic projects and hands-on engineering experience, I've explored digital system design, hardware implementation, control systems, and embedded applications.

My long-term goal is to build a career in VLSI and hardware engineering, developing efficient, reliable, and innovative electronic systems. I'm always eager to learn, collaborate with others, and take on challenging projects that help me grow as an engineer.`;

  // Use dynamic profile bio from database; if empty or matching the legacy placeholder, use the updated biography
  const isLegacyBio = !profile?.bio || profile.bio.includes("hardware and intelligent computing. My interests span VLSI design, FPGA development, digital systems, embedded systems and hardware-oriented programming");
  const rawBio = isLegacyBio ? defaultBio : (profile?.bio ?? defaultBio);
  const bioParagraphs = rawBio.split(/\n\s*\n/).filter(Boolean);

  return (
    <section id="about" ref={sectionRef} className={styles.aboutSection}>
      <div className={styles.container}>
        {/* Section Heading: Centered */}
        <motion.div 
          className={styles.header}
          initial={APPLE_HEADER_INITIAL}
          whileInView={APPLE_HEADER_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={APPLE_HEADER_TRANSITION}
        >
          <p className={styles.subtitle}>Get to know more</p>
          <h2 className={styles.heading}>About Me</h2>
        </motion.div>

        {/* Two-Column Layout */}
        <div className={styles.aboutWrapper}>
          {/* Left Column: Portrait Profile Photo with scroll parallax */}
          <motion.div 
            className={styles.imageColumn}
            style={{ y: portraitY, scale: portraitScale }}
            initial={{ opacity: 0, scale: 0.92, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            viewport={APPLE_VIEWPORT}
            transition={{ duration: 0.9, ease: APPLE_EASE }}
          >
            <div className={styles.imageFrame}>
              {profile?.profile_image_url ? (
                <Image 
                  src={profile.profile_image_url} 
                  alt={profile.name || "Profile Photo"} 
                  fill
                  sizes="320px"
                  className={styles.profileImage} 
                  priority
                  quality={85}
                  unoptimized
                />
              ) : (
                <div className={styles.placeholderPhoto}>
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="8" r="5" />
                    <path d="M20 21a8 8 0 1 0-16 0" />
                  </svg>
                  <span>Profile Photo</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column: Three Information Cards & Biography */}
          <div className={styles.contentColumn}>
            {/* Three Cards in a Horizontal Row */}
            <div className={styles.cardsGrid}>
              {/* Card 1: Experience */}
              <motion.div
                data-spotlight="card"
                className={styles.card}
                initial={APPLE_CARD_INITIAL}
                whileInView={APPLE_CARD_ANIMATE}
                viewport={APPLE_VIEWPORT}
                transition={appleCardTransition(0, 0.08)}
                whileHover={{ y: -5, scale: 1.015, transition: { duration: 0.35, ease: APPLE_EASE } }}
              >
                <div className={styles.cardIcon}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="6" />
                    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                  </svg>
                </div>
                <h3 className={styles.cardTitle}>Experience</h3>
                <p className={styles.cardPrimaryText}>{experienceTitle}</p>
                <p className={styles.cardSecondaryText}>{experienceSubtitle}</p>
              </motion.div>

              {/* Card 2: Education */}
              <motion.div
                data-spotlight="card"
                className={styles.card}
                initial={APPLE_CARD_INITIAL}
                whileInView={APPLE_CARD_ANIMATE}
                viewport={APPLE_VIEWPORT}
                transition={appleCardTransition(1, 0.08)}
                whileHover={{ y: -5, scale: 1.015, transition: { duration: 0.35, ease: APPLE_EASE } }}
              >
                <div className={styles.cardIcon}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                </div>
                <h3 className={styles.cardTitle}>Education</h3>
                <p className={styles.cardPrimaryText}>{educationDegree}</p>
                <p className={styles.cardSecondaryText}>{educationInstitution}</p>
              </motion.div>

              {/* Card 3: Projects */}
              <motion.div
                data-spotlight="card"
                className={styles.card}
                initial={APPLE_CARD_INITIAL}
                whileInView={APPLE_CARD_ANIMATE}
                viewport={APPLE_VIEWPORT}
                transition={appleCardTransition(2, 0.08)}
                whileHover={{ y: -5, scale: 1.015, transition: { duration: 0.35, ease: APPLE_EASE } }}
              >
                <div className={styles.cardIcon}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
                  </svg>
                </div>
                <h3 className={styles.cardTitle}>Projects</h3>
                <p className={styles.cardPrimaryText}>{projectsPrimary}</p>
                <p className={styles.cardSecondaryText}>{projectsSecondary}</p>
              </motion.div>
            </div>

            {/* Biography Under Cards */}
            <div className={styles.bioWrapper}>
              {bioParagraphs.map((paragraph, idx) => (
                <motion.p
                  key={idx}
                  className={styles.bioParagraph}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={APPLE_VIEWPORT}
                  transition={{ duration: 0.72, delay: 0.14 + idx * 0.08, ease: APPLE_EASE }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
