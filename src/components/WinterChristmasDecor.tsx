"use client";

import React, { useEffect, useState } from "react";
import styles from "./WinterChristmasDecor.module.css";

/**
 * Photorealistic, translucent Christmas background elements rendered strictly
 * when Winter mode is active. Placed at z-index: 0 behind all portfolio text
 * and foreground cards, fading out cleanly when scrolled past the Hero.
 */
export default function WinterChristmasDecor() {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const threshold = Math.max(240, window.innerHeight * 0.42);
      setScrolledPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`${styles.christmasScene} ${
        scrolledPastHero ? styles.christmasSceneHidden : ""
      }`}
      aria-hidden="true"
    >
      {/* 1. Photorealistic Santa Claus & Reindeer Sleigh in Upper Night Sky */}
      <div className={styles.santaSkyTrack}>
        <div className={styles.santaSleighFlight}>
          <img
            src="/images/realistic-santa-sleigh.webp?v=2"
            alt=""
            className={styles.santaImage}
            draggable={false}
          />
        </div>
      </div>

      {/* 2. Photorealistic Snow-Frosted Christmas Tree (Left Snowbank) */}
      <div className={styles.treeClusterWrapper}>
        <div className={styles.treeAmbientHalo} />
        <img
          src="/images/realistic-christmas-tree.webp"
          alt=""
          className={styles.treeImage}
          draggable={false}
        />
      </div>

      {/* 2b. Articulated Real Santa Walking Right -> Left Across Snow & Waving Hi/Bye */}
      <div className={styles.walkingSantaTrack}>
        <div className={styles.walkingSantaMover}>
          <div className={styles.walkingSantaBob}>
            <div className={styles.standingSantaHalo} />
            {/* Back Leg */}
            <img
              src="/images/santa-rig-leg-back.webp"
              alt=""
              className={`${styles.santaRigLayer} ${styles.santaLegBack}`}
              draggable={false}
            />
            {/* Front Leg */}
            <img
              src="/images/santa-rig-leg-front.webp"
              alt=""
              className={`${styles.santaRigLayer} ${styles.santaLegFront}`}
              draggable={false}
            />
            {/* Torso, Fur Coat, Face & Sack (renders in front of leg hips) */}
            <img
              src="/images/santa-rig-torso.webp"
              alt=""
              className={`${styles.santaRigLayer} ${styles.santaTorso}`}
              draggable={false}
            />
            {/* Waving Forearm & Hand ("Hi / Bye") pivoted at Elbow */}
            <img
              src="/images/santa-rig-arm.webp"
              alt=""
              className={`${styles.santaRigLayer} ${styles.santaWavingArm}`}
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* 3a. Photorealistic Wrapped Presents Beside Tree */}
      <div className={styles.leftGiftsWrapper}>
        <div className={styles.giftsAmbientHalo} />
        <img
          src="/images/realistic-christmas-gifts.webp"
          alt=""
          className={styles.giftsImage}
          draggable={false}
        />
      </div>

      {/* 3b. Photorealistic Wrapped Presents (Right Snowbank) */}
      <div className={styles.rightGiftsWrapper}>
        <div className={styles.giftsAmbientHalo} />
        <img
          src="/images/realistic-christmas-gifts.webp"
          alt=""
          className={styles.giftsImage}
          draggable={false}
        />
      </div>
    </div>
  );
}
