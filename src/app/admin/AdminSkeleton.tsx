import styles from "./AdminSkeleton.module.css";

interface AdminSkeletonProps {
  mode?: "dashboard" | "manager" | "profile";
  pageTitle?: string;
}

export default function AdminSkeleton({ mode = "dashboard", pageTitle }: AdminSkeletonProps) {
  if (mode === "dashboard") {
    return (
      <div className={styles.dashboardShell} aria-busy="true" aria-live="polite">
        <aside className={styles.dashboardSidebar}>
          <div className={`${styles.shimmer} ${styles.brandStub}`} />
          {[...Array(8)].map((_, i) => (
            <div key={i} className={`${styles.shimmer} ${styles.navStub}`} />
          ))}
        </aside>

        <div className={styles.dashboardMainCol}>
          <header className={styles.skeletonHeader}>
            <div className={`${styles.shimmer} ${styles.skeletonTitle}`} />
            <div className={`${styles.shimmer} ${styles.searchStub}`} />
          </header>

          <main className={styles.skeletonMain}>
            <div className={`${styles.shimmer} ${styles.heroStub}`} />
            <div className={styles.bentoGrid}>
              <div className={styles.stackCol}>
                <div className={`${styles.shimmer} ${styles.kpiStub}`} />
                <div className={`${styles.shimmer} ${styles.chartStub}`} />
                <div className={`${styles.shimmer} ${styles.tableStub}`} />
              </div>
              <div className={styles.stackCol}>
                <div className={`${styles.shimmer} ${styles.railTopStub}`} />
                <div className={`${styles.shimmer} ${styles.railBottomStub}`} />
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.skeletonContainer} aria-busy="true" aria-live="polite">
      <header className={styles.skeletonHeader}>
        {pageTitle ? (
          <h1 className={styles.managerPageHeading}>{pageTitle}</h1>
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
