/* eslint-disable */
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as motion from "framer-motion/client";
import styles from "./Experience.module.css";
import type { Experience } from "@/lib/supabase/types";
import { getExperienceDetail, type ExperienceDetail } from "@/data/experiences";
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

export default function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  const [showAll, setShowAll] = useState(false);
  const [cardPhotoIdx, setCardPhotoIdx] = useState<Record<string, number>>({});
  const [activeDetail, setActiveDetail] = useState<{ exp: Experience; detail: ExperienceDetail } | null>(null);
  const [modalPhotoIdx, setModalPhotoIdx] = useState(0);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!activeDetail) return;
    scrollBodyRef.current?.scrollTo({ top: 0 });
    closeBtnRef.current?.focus({ preventScroll: true });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveDetail(null);
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        setModalPhotoIdx((prev) => (prev + 1) % activeDetail.detail.photos.length);
      }
      if (e.key === "ArrowLeft") {
        setModalPhotoIdx((prev) => (prev - 1 + activeDetail.detail.photos.length) % activeDetail.detail.photos.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [activeDetail]);

  if (!experiences || experiences.length === 0) return null;

  const displayedExperiences = showAll ? experiences : experiences.slice(0, 2);

  const openDetailModal = (exp: Experience, detail: ExperienceDetail, startPhoto = 0) => {
    setModalPhotoIdx(startPhoto);
    setActiveDetail({ exp, detail });
  };

  return (
    <section id="experience" className={styles.experienceSection}>
      <div className={styles.container}>
        {/* Section Heading: Centered */}
        <motion.div
          className={styles.header}
          initial={APPLE_HEADER_INITIAL}
          whileInView={APPLE_HEADER_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={APPLE_HEADER_TRANSITION}
        >
          <p className={styles.subtitle}>My Professional Journey</p>
          <h2 className={styles.heading}>Experiences</h2>
        </motion.div>

        {/* Experiences Grid */}
        <div className={displayedExperiences.length === 1 ? styles.singleGrid : styles.grid}>
          {displayedExperiences.map((exp, idx) => {
            const detail = getExperienceDetail(exp);
            const roleType = exp.title.toLowerCase().includes("intern") ? "Internship" : "Experience";
            const badgeLabel = exp.organization || roleType;
            const activeIdx = cardPhotoIdx[exp.id] ?? 0;
            const showCardCarousel = Boolean(detail && !detail.hideCardCarousel && detail.photos.length > 1);
            const heroPhoto = detail?.coverImage || detail?.photos[activeIdx]?.src || exp.image_url;
            const heroPosition = detail?.coverImage ? "center" : detail?.photos[activeIdx]?.objectPosition || "center";

            return (
              <motion.div
                key={exp.id}
                data-spotlight="card"
                className={styles.card}
                initial={APPLE_CARD_INITIAL}
                whileInView={APPLE_CARD_ANIMATE}
                viewport={APPLE_VIEWPORT}
                transition={appleCardTransition(idx % 2)}
                whileHover={{ y: -6, scale: 1.012, transition: { duration: 0.35, ease: APPLE_EASE } }}
              >
                {/* Top Image Banner */}
                <div
                  className={`${styles.imageWrapper} ${detail ? styles.clickableBanner : ""}`}
                  onClick={() => detail && openDetailModal(exp, detail, activeIdx)}
                  role={detail ? "button" : undefined}
                  tabIndex={detail ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (detail && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      openDetailModal(exp, detail, activeIdx);
                    }
                  }}
                  aria-label={detail ? `Open full details and gallery for ${exp.title}` : undefined}
                >
                  <div className={styles.categoryBadge}>
                    <span className={styles.badgeDot} />
                    <span>{badgeLabel}</span>
                  </div>

                  {showCardCarousel && detail && (
                    <span className={styles.photoCountBadge}>
                      {detail.photos.length} Photos
                    </span>
                  )}

                  {showCardCarousel && detail ? (
                    <div className={styles.bannerSlides}>
                      {detail.photos.map((photo, pIdx) => (
                        <img
                          key={photo.src}
                          src={photo.src}
                          alt={photo.alt}
                          className={`${styles.experienceImage} ${styles.experienceSlide} ${
                            activeIdx === pIdx ? styles.experienceSlideActive : ""
                          }`}
                          style={{ objectPosition: photo.objectPosition || "center" }}
                          loading="eager"
                          decoding="async"
                          fetchPriority={pIdx === 0 ? "high" : "auto"}
                        />
                      ))}
                    </div>
                  ) : heroPhoto ? (
                    <img
                      src={heroPhoto}
                      alt={exp.title}
                      className={styles.experienceImage}
                      style={{ objectPosition: heroPosition }}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                    />
                  ) : (
                    <div className={styles.placeholderImage}>
                      <svg className={styles.placeholderIcon} width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    </div>
                  )}

                  {/* Minimal Apple-style hover chevrons & pill dots inside banner */}
                  {showCardCarousel && detail && (
                    <>
                      <button
                        type="button"
                        className={`${styles.bannerArrow} ${styles.bannerArrowLeft}`}
                        aria-label="Previous photo"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardPhotoIdx((prev) => ({
                            ...prev,
                            [exp.id]: (activeIdx - 1 + detail.photos.length) % detail.photos.length,
                          }));
                        }}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className={`${styles.bannerArrow} ${styles.bannerArrowRight}`}
                        aria-label="Next photo"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardPhotoIdx((prev) => ({
                            ...prev,
                            [exp.id]: (activeIdx + 1) % detail.photos.length,
                          }));
                        }}
                      >
                        ›
                      </button>
                      <div
                        className={styles.appleDotsWrap}
                        onClick={(e) => e.stopPropagation()}
                        role="tablist"
                        aria-label={`${exp.title} photos`}
                      >
                        {detail.photos.map((photo, pIdx) => (
                          <button
                            key={photo.src}
                            type="button"
                            role="tab"
                            aria-selected={activeIdx === pIdx}
                            aria-label={`Photo ${pIdx + 1}: ${photo.caption}`}
                            onClick={() => setCardPhotoIdx((prev) => ({ ...prev, [exp.id]: pIdx }))}
                            className={`${styles.appleDot} ${activeIdx === pIdx ? styles.appleDotActive : ""}`}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  <div className={styles.imageOverlay}>
                    <h3 className={styles.cardTitle}>{exp.title}</h3>
                    {exp.location && (
                      <span className={styles.cardOrg}>{exp.location}</span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className={styles.cardBody}>
                  <p className={styles.cardDesc}>{exp.description}</p>

                  {exp.technologies && exp.technologies.length > 0 && (
                    <div className={styles.tags}>
                      {exp.technologies.map((tag) => (
                        <span key={tag} className={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className={styles.buttonWrapper}>
                    {detail ? (
                      <div className={styles.cardActionsRow}>
                        <button
                          type="button"
                          onClick={() => openDetailModal(exp, detail, activeIdx)}
                          className={styles.exploreBtn}
                        >
                          Explore Details →
                        </button>
                        {detail.liveUrl && (
                          <a
                            href={detail.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.liveSiteBtn}
                          >
                            Live Site ↗
                          </a>
                        )}
                      </div>
                    ) : (
                      <a href="#contact" className={styles.exploreBtn}>
                        Explore Details →
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Actions */}
        {experiences.length > 2 && (
          <div className={styles.bottomActions}>
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className={styles.viewMoreBtn}
            >
              {showAll ? "View less" : "View more"}
            </button>

            <div className={styles.chevronIndicator} aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="7 9 12 14 17 9" />
                <polyline points="7 13 12 18 17 13" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Experience & Gallery Viewer (Apple-style) */}
      {activeDetail &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.modalBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeDetail.exp.title} Details`}
          >
            <div className={styles.modalPanel}>
              <header className={styles.modalTopBar}>
                <div className={styles.modalTitleMeta}>
                  <span className={styles.modalBadge}>{activeDetail.detail.badge}</span>
                  <span className={styles.modalDate}>{activeDetail.detail.dateLabel}</span>
                </div>

                <span className={styles.modalBarTitle}>{activeDetail.exp.title}</span>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setActiveDetail(null)}
                  className={styles.modalCloseBtn}
                  aria-label="Close experience view (Esc)"
                  title="Close (Esc)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                  <span>Close</span>
                  <kbd className={styles.escBadge}>ESC</kbd>
                </button>
              </header>

              <div ref={scrollBodyRef} className={styles.modalScrollBody}>
                <div className={styles.modalInner}>
                {/* Interactive 3-Photo Gallery */}
                <div className={styles.galleryStage}>
                  <div className={styles.galleryMainWrap}>
                    {activeDetail.detail.photos.map((photo, idx) => (
                      <img
                        key={photo.src}
                        src={photo.src}
                        alt={photo.alt}
                        className={`${styles.galleryMainImg} ${styles.gallerySlide} ${
                          modalPhotoIdx === idx ? styles.gallerySlideActive : ""
                        }`}
                        style={{
                          objectPosition: photo.objectPosition || "center",
                        }}
                        loading="eager"
                        decoding="async"
                      />
                    ))}
                    {activeDetail.detail.photos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setModalPhotoIdx(
                              (prev) =>
                                (prev - 1 + activeDetail.detail.photos.length) %
                                activeDetail.detail.photos.length
                            )
                          }
                          className={`${styles.galleryArrow} ${styles.galleryArrowLeft}`}
                          aria-label="Previous photo"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setModalPhotoIdx((prev) => (prev + 1) % activeDetail.detail.photos.length)
                          }
                          className={`${styles.galleryArrow} ${styles.galleryArrowRight}`}
                          aria-label="Next photo"
                        >
                          ›
                        </button>
                      </>
                    )}
                    <span className={styles.galleryCounter}>
                      {modalPhotoIdx + 1} / {activeDetail.detail.photos.length}
                    </span>
                  </div>
                  <p className={styles.galleryCaption}>
                    {activeDetail.detail.photos[modalPhotoIdx].caption}
                  </p>
                  <div className={styles.galleryThumbs}>
                    {activeDetail.detail.photos.map((photo, idx) => (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() => setModalPhotoIdx(idx)}
                        className={`${styles.galleryThumbBtn} ${modalPhotoIdx === idx ? styles.galleryThumbActive : ""}`}
                        aria-label={`Select photo ${idx + 1}`}
                      >
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className={styles.galleryThumbImg}
                          style={{ objectPosition: photo.objectPosition || "center" }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Header & Links */}
                <div className={styles.modalHeroText}>
                  <p className={styles.modalEventLabel}>{activeDetail.detail.eventLabel}</p>
                  <h2 className={styles.modalHeading}>{activeDetail.exp.title}</h2>
                  <p className={styles.modalSubtitle}>{activeDetail.detail.subtitle}</p>
                  <div className={styles.modalActionRow}>
                    {activeDetail.detail.liveUrl && (
                      <a
                        href={activeDetail.detail.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.modalPrimaryBtn}
                      >
                        Open Live Website ↗
                      </a>
                    )}
                    {activeDetail.detail.videoUrl && (
                      <a
                        href={activeDetail.detail.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.modalSecondaryBtn}
                      >
                        Watch Video Demo ↗
                      </a>
                    )}
                    {activeDetail.detail.pitchDeckUrl && (
                      <a
                        href={activeDetail.detail.pitchDeckUrl}
                        download={activeDetail.detail.pitchDeckName || true}
                        className={styles.modalSecondaryBtn}
                      >
                        {activeDetail.detail.pitchDeckLabel || "Download PPT Deck (PDF) ↓"}
                      </a>
                    )}
                    {activeDetail.detail.reportPdfUrl && (
                      <a
                        href={activeDetail.detail.reportPdfUrl}
                        download={activeDetail.detail.reportPdfName || true}
                        className={styles.modalSecondaryBtn}
                      >
                        {activeDetail.detail.reportPdfLabel || "Download Full Report (PDF) ↓"}
                      </a>
                    )}
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className={styles.metaGrid}>
                  {activeDetail.detail.metadata.map((item) => (
                    <div key={item.label} className={styles.metaCard}>
                      <span className={styles.metaLabel}>{item.label}</span>
                      <span className={styles.metaValue}>{item.value}</span>
                    </div>
                  ))}
                </div>

                {/* Overview & Problem Statement */}
                <div className={styles.dualGrid}>
                  <div className={styles.sectionBox}>
                    <h3 className={styles.sectionTitle}>{activeDetail.detail.overviewTitle || "Solution Overview"}</h3>
                    <p className={styles.sectionBody}>{activeDetail.detail.overview}</p>
                  </div>
                  <div className={styles.sectionBox}>
                    <h3 className={styles.sectionTitle}>{activeDetail.detail.problemTitle || "Problem Statement (SIH26102)"}</h3>
                    <p className={styles.sectionBody}>{activeDetail.detail.problemStatement}</p>
                  </div>
                </div>

                {/* Architecture / Workflow Loop */}
                <div className={styles.sectionBox}>
                  <h3 className={styles.sectionTitle}>{activeDetail.detail.architectureTitle || "System Architecture & Risk Intelligence Loop"}</h3>
                  <div className={styles.stagesGrid}>
                    {activeDetail.detail.architectureStages.map((st) => (
                      <div key={st.step} className={styles.stageItem}>
                        <span className={styles.stageNum}>{st.step}</span>
                        <div>
                          <h4 className={styles.stageName}>{st.title}</h4>
                          <p className={styles.stageDesc}>{st.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Models / Signals + Metrics / Portals */}
                <div className={styles.dualGrid}>
                  <div className={styles.sectionBox}>
                    <h3 className={styles.sectionTitle}>{activeDetail.detail.riskSignalsTitle || "6 AI / ML Risk Signals"}</h3>
                    <div className={styles.compactList}>
                      {activeDetail.detail.riskSignals.map((sig) => (
                        <div key={sig.title} className={styles.compactItem}>
                          <strong>{sig.title}:</strong> <span>{sig.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={styles.sectionBox}>
                    <h3 className={styles.sectionTitle}>{activeDetail.detail.portalsTitle || "4 Role-Based Portals"}</h3>
                    <div className={styles.compactList}>
                      {activeDetail.detail.portals.map((p) => (
                        <div key={p.name} className={styles.compactItem}>
                          <strong>{p.name}:</strong> <span>{p.purpose}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Technology Stack Table */}
                <div className={styles.sectionBox}>
                  <h3 className={styles.sectionTitle}>{activeDetail.detail.techStackTitle || "Technology Stack"}</h3>
                  <div className={styles.stackTableWrap}>
                    <table className={styles.stackTable}>
                      <thead>
                        <tr>
                          <th>Layer / Category</th>
                          <th>Technologies &amp; Tools</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeDetail.detail.techStack.map((row) => (
                          <tr key={row.category}>
                            <td className={styles.stackCat}>{row.category}</td>
                            <td>{row.tools}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Impact & Future Scope */}
                <div className={styles.dualGrid}>
                  <div className={styles.sectionBox}>
                    <h3 className={styles.sectionTitle}>{activeDetail.detail.impactTitle || "Impact & Benefits"}</h3>
                    <ul className={styles.bulletList}>
                      {activeDetail.detail.impactAndBenefits.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                  <div className={styles.sectionBox}>
                    <h3 className={styles.sectionTitle}>{activeDetail.detail.limitationsTitle || "Limitations & Future Scope"}</h3>
                    <ul className={styles.bulletList}>
                      {activeDetail.detail.limitationsAndFuture.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* References */}
                <div className={styles.sectionBox}>
                  <h3 className={styles.sectionTitle}>References &amp; Resources</h3>
                  <ul className={styles.bulletList}>
                    {activeDetail.detail.references.map((ref) => (
                      <li key={ref.label}>
                        <strong>{ref.label}:</strong> {ref.detail}{" "}
                        {ref.url && (
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.inlineLink}
                          >
                            [Open ↗]
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
