"use client";

import * as motion from "framer-motion/client";
import styles from "./Achievements.module.css";
import type { Achievement } from "@/lib/supabase/types";
import {
  APPLE_VIEWPORT,
  APPLE_HEADER_INITIAL,
  APPLE_HEADER_ANIMATE,
  APPLE_HEADER_TRANSITION,
  APPLE_CARD_INITIAL,
  APPLE_CARD_ANIMATE,
  appleCardTransition,
} from "@/lib/apple-motion";

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
  if (!achievements || achievements.length === 0) {
    return null;
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  return (
    <section id="achievements" className={styles.section}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={APPLE_HEADER_INITIAL}
          whileInView={APPLE_HEADER_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={APPLE_HEADER_TRANSITION}
        >
          <div className={styles.subtitle}>// Honors &amp; Recognitions</div>
          <h2 className={styles.heading}>Achievements.</h2>
        </motion.div>

        <div className={styles.timeline}>
          {achievements.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              className={styles.card}
              initial={APPLE_CARD_INITIAL}
              whileInView={APPLE_CARD_ANIMATE}
              viewport={APPLE_VIEWPORT}
              transition={appleCardTransition(index)}
            >
              <div className={styles.node} />
              <div className={styles.content}>
                <div className={styles.titleRow}>
                  <h3 className={styles.title}>{achievement.title}</h3>
                  {achievement.date && (
                    <span className={styles.date}>{formatDate(achievement.date)}</span>
                  )}
                </div>
                
                {achievement.description && (
                  <p className={styles.description}>{achievement.description}</p>
                )}
                
                {achievement.url && (
                  <a
                    href={achievement.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.linkBtn}
                  >
                    View details →
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
