import styles from "./AdminSkeleton.module.css";

interface AdminSkeletonProps {
  mode?: "dashboard" | "manager" | "profile";
  pageTitle?: string;
}

export default function AdminSkeleton({ mode = "dashboard", pageTitle }: AdminSkeletonProps) {
  if (mode === "dashboard") {
    return (
      <div className={styles.skeletonContainer} aria-busy="true" aria-live="polite" style={{ display: "grid", gridTemplateColumns: "248px minmax(0, 1fr)", minHeight: "100dvh" }}>
        <aside style={{ borderRight: "1px solid rgba(255,255,255,0.08)", padding: "18px 12px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div className={styles.shimmer} style={{ height: "36px", borderRadius: "11px", marginBottom: "14px" }} />
          {[...Array(9)].map((_, i) => (
            <div key={i} className={styles.shimmer} style={{ height: "34px", borderRadius: "12px" }} />
          ))}
        </aside>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <header className={styles.skeletonHeader}>
            <div className={`${styles.shimmer} ${styles.skeletonTitle}`} />
            <div className={styles.shimmer} style={{ height: "34px", width: "220px", borderRadius: "9999px" }} />
          </header>

          <main className={styles.skeletonMain} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className={styles.shimmer} style={{ height: "64px", borderRadius: "14px", width: "420px" }} />
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 320px", gap: "18px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div className={styles.shimmer} style={{ height: "160px", borderRadius: "22px" }} />
                <div className={styles.shimmer} style={{ height: "270px", borderRadius: "22px" }} />
                <div className={styles.shimmer} style={{ height: "220px", borderRadius: "22px" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div className={styles.shimmer} style={{ height: "300px", borderRadius: "22px" }} />
                <div className={styles.shimmer} style={{ height: "240px", borderRadius: "22px" }} />
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Manager skeleton (Projects, Skills, Experience, Education, Certs, etc.)
  return (
    <div className={styles.skeletonContainer} aria-busy="true" aria-live="polite">
      <header className={styles.skeletonHeader}>
        {pageTitle ? (
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>{pageTitle}</h1>
        ) : (
          <div className={`${styles.shimmer} ${styles.skeletonTitle}`} />
        )}
        <div className={`${styles.shimmer} ${styles.skeletonBackLink}`} />
      </header>

      <main className={styles.skeletonMain}>
        <div className={styles.managerToolbar}>
          <div className={`${styles.shimmer} ${styles.managerTitle}`} />
          <div className={`${styles.shimmer} ${styles.managerAddBtn}`} />
        </div>

        <div className={styles.managerGrid}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className={styles.managerCard}>
              <div className={`${styles.shimmer} ${styles.cardHeader}`} />
              <div className={`${styles.shimmer} ${styles.cardBody}`} />
              <div className={styles.cardFooter}>
                <div className={`${styles.shimmer} ${styles.cardPill}`} />
                <div className={styles.cardActions}>
                  <div className={`${styles.shimmer} ${styles.cardActionBtn}`} />
                  <div className={`${styles.shimmer} ${styles.cardActionBtn}`} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
