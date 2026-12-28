"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { invalidateDashboard } from "./actions";
import type { Message } from "@/lib/supabase/types";
import styles from "./admin.module.css";

export interface AdminDashboardProps {
  userEmail: string;
  stats: {
    projectsCount: number;
    skillsCount: number;
    experiencesCount: number;
    educationCount: number;
    certificationsCount: number;
    achievementsCount: number;
    testimonialsCount: number;
    totalMessagesCount: number;
    unreadMessagesCount: number;
    recentMessages: Message[];
  };
}

interface CmsLink {
  label: string;
  href: string;
  count?: number;
  desc: string;
  color: string;
}

const I = {
  overview: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.8" />
      <rect x="14" y="3" width="7" height="7" rx="1.8" />
      <rect x="3" y="14" width="7" height="7" rx="1.8" />
      <rect x="14" y="14" width="7" height="7" rx="1.8" />
    </svg>
  ),
  search: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  ),
  analytics: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19h16" />
      <path d="M7 15v-4M12 15V7M17 15v-6" />
    </svg>
  ),
  inbox: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  layers: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 10 5-10 5L2 7Z" />
      <path d="m2 12 10 5 10-5" />
      <path d="m2 17 10 5 10-5" />
    </svg>
  ),
  sparkles: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.8 5.2a2 2 0 0 1-1.3 1.3L3.7 11.3l5.2 1.8a2 2 0 0 1 1.3 1.3l1.8 5.2 1.8-5.2a2 2 0 0 1 1.3-1.3l5.2-1.8-5.2-1.8a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  ),
  user: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  ),
  bell: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  sidebar: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M9 3v18" />
    </svg>
  ),
  refresh: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  ),
  external: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  ),
  sun: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  moon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  ),
  chevron: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  menu: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  ),
  logout: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </svg>
  ),
  arrow: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  ),
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function AdminDashboardShell({ userEmail, stats }: AdminDashboardProps) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmsOpen, setCmsOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");
  const [msgTab, setMsgTab] = useState<"all" | "unread">("all");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdActiveIdx, setCmdActiveIdx] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const cmdInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      setTheme(current);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setCmdQuery("");
      setCmdActiveIdx(0);
      requestAnimationFrame(() => cmdInputRef.current?.focus());
    }
  }, [cmdOpen]);

  const setAppTheme = (next: "light" | "dark") => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // ignore storage errors
    }
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await invalidateDashboard();
      router.refresh();
    } catch {
      router.refresh();
    } finally {
      setTimeout(() => setRefreshing(false), 380);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  };

  const cmsLinks: CmsLink[] = useMemo(
    () => [
      { label: "Projects", href: "/admin/projects", count: stats.projectsCount, desc: "Builds, live demos & full reports", color: "#0071e3" },
      { label: "Experience", href: "/admin/experience", count: stats.experiencesCount, desc: "Hackathons, internships & roles", color: "#5e5ce6" },
      { label: "Skills", href: "/admin/skills", count: stats.skillsCount, desc: "VLSI, RTL, EDA & software stack", color: "#32ade6" },
      { label: "Education", href: "/admin/education", count: stats.educationCount, desc: "Degrees, coursework & timeline", color: "#8e8e93" },
      { label: "Certifications", href: "/admin/certifications", count: stats.certificationsCount, desc: "Verified credentials & courses", color: "#ff9f0a" },
      { label: "Achievements", href: "/admin/achievements", count: stats.achievementsCount, desc: "Awards, honors & recognitions", color: "#30d158" },
      { label: "Testimonials", href: "/admin/testimonials", count: stats.testimonialsCount, desc: "Moderated reviews & quotes", color: "#ff375f" },
    ],
    [stats]
  );

  const allJumpItems = useMemo(
    () => [
      { label: "Overview", href: "/admin", group: "Dashboard", icon: I.overview as ReactNode },
      { label: "Analytics", href: "/admin/analytics", group: "Dashboard", icon: I.analytics as ReactNode },
      { label: "Messages", href: "/admin/messages", group: "Inbox", icon: I.inbox as ReactNode },
      { label: "Profile & Resume", href: "/admin/profile", group: "Settings", icon: I.user as ReactNode },
      { label: "Guide AI", href: "/admin/guide", group: "Assistant", icon: I.sparkles as ReactNode },
      ...cmsLinks.map((c) => ({ label: c.label, href: c.href, group: "Content", icon: I.layers as ReactNode })),
    ],
    [cmsLinks]
  );

  const filteredJump = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return allJumpItems;
    return allJumpItems.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [allJumpItems, cmdQuery]);

  const handleCmdKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredJump.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCmdActiveIdx((prev) => (prev + 1) % filteredJump.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCmdActiveIdx((prev) => (prev - 1 + filteredJump.length) % filteredJump.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredJump[cmdActiveIdx] || filteredJump[0];
      if (target) {
        setCmdOpen(false);
        router.push(target.href);
      }
    }
  };

  const totalEntries =
    stats.projectsCount +
    stats.skillsCount +
    stats.experiencesCount +
    stats.educationCount +
    stats.certificationsCount +
    stats.achievementsCount +
    stats.testimonialsCount;

  const populatedSections = [
    stats.projectsCount,
    stats.skillsCount,
    stats.experiencesCount,
    stats.educationCount,
    stats.certificationsCount,
    stats.achievementsCount,
    stats.testimonialsCount,
  ].filter((n) => n > 0).length;

  const completenessPct = Math.round((populatedSections / 7) * 100);
  const ringCircumference = 2 * Math.PI * 22;
  const ringOffset = ringCircumference * (1 - completenessPct / 100);

  const chartSeries = useMemo(
    () => [
      { label: "Skills", value: stats.skillsCount, color: "#0a84ff" },
      { label: "Projects", value: stats.projectsCount, color: "#5e5ce6" },
      { label: "Certs", value: stats.certificationsCount, color: "#ff9f0a" },
      { label: "Awards", value: stats.achievementsCount, color: "#30d158" },
      { label: "Reviews", value: stats.testimonialsCount, color: "#ff375f" },
      { label: "Exp.", value: stats.experiencesCount, color: "#64d2ff" },
      { label: "Edu.", value: stats.educationCount, color: "#8e8e93" },
    ],
    [stats]
  );

  const maxBar = Math.max(1, ...chartSeries.map((s) => s.value));

  const displayedMessages = useMemo(() => {
    const list = stats.recentMessages || [];
    return msgTab === "unread" ? list.filter((m) => m.status === "unread") : list;
  }, [stats.recentMessages, msgTab]);

  const initials = (userEmail?.slice(0, 2) || "SA").toUpperCase();
  const displayName = userEmail?.split("@")[0]?.replace(/[._-]/g, " ") || "Shreyas";

  return (
    <div
      className={`${styles.appleShell} ${theme === "dark" ? styles.darkMode : styles.lightMode} ${
        collapsed ? styles.isCollapsed : ""
      }`}
    >
      {mobileOpen && (
        <button
          type="button"
          className={styles.mobileScrim}
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Frosted macOS Sidebar */}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandHeader}>
          <Link href="/admin" className={styles.brandLink} onClick={() => setMobileOpen(false)}>
            <span className={styles.brandGlyph}>SA</span>
            {!collapsed && (
              <div className={styles.brandTextWrap}>
                <span className={styles.brandWordmark}>Studio</span>
                <span className={styles.brandSub}>Portfolio Admin</span>
              </div>
            )}
          </Link>
        </div>

        <nav className={styles.nav} aria-label="Admin navigation">
          <Link href="/admin" className={`${styles.navItem} ${styles.navItemActive}`} title="Overview">
            <span className={styles.navIcon}>{I.overview}</span>
            {!collapsed && <span className={styles.navLabel}>Overview</span>}
          </Link>

          <Link href="/admin/analytics" className={styles.navItem} title="Analytics">
            <span className={styles.navIcon}>{I.analytics}</span>
            {!collapsed && (
              <>
                <span className={styles.navLabel}>Analytics</span>
                <span className={styles.navLiveDot} aria-label="Live" />
              </>
            )}
          </Link>

          <Link href="/admin/messages" className={styles.navItem} title="Messages">
            <span className={styles.navIcon}>{I.inbox}</span>
            {!collapsed && (
              <>
                <span className={styles.navLabel}>Messages</span>
                {stats.unreadMessagesCount > 0 && (
                  <span className={styles.navBadge}>{stats.unreadMessagesCount}</span>
                )}
              </>
            )}
          </Link>

          <div className={styles.navGroup}>
            <button
              type="button"
              className={styles.navGroupHeader}
              onClick={() => (collapsed ? setCollapsed(false) : setCmsOpen((v) => !v))}
              aria-expanded={cmsOpen}
              title="Content"
            >
              <span className={styles.navIcon}>{I.layers}</span>
              {!collapsed && (
                <>
                  <span className={styles.navLabel}>Content</span>
                  <span className={`${styles.groupChevron} ${cmsOpen ? styles.groupChevronOpen : ""}`}>
                    {I.chevron}
                  </span>
                </>
              )}
            </button>

            {!collapsed && cmsOpen && (
              <div className={styles.subNavList}>
                {cmsLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={styles.subNavItem}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className={styles.subNavDot} style={{ background: item.color }} />
                    <span className={styles.subNavLabel}>{item.label}</span>
                    <span className={styles.subNavCount}>{item.count ?? 0}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/admin/guide" className={styles.navItem} title="Guide AI">
            <span className={styles.navIcon}>{I.sparkles}</span>
            {!collapsed && <span className={styles.navLabel}>Guide AI</span>}
          </Link>

          <Link href="/admin/profile" className={styles.navItem} title="Profile">
            <span className={styles.navIcon}>{I.user}</span>
            {!collapsed && <span className={styles.navLabel}>Profile</span>}
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          {!collapsed ? (
            <>
              <div className={styles.segmentedSmall} role="group" aria-label="Appearance">
                <button
                  type="button"
                  onClick={() => setAppTheme("light")}
                  className={`${styles.segSmallBtn} ${theme === "light" ? styles.segSmallActive : ""}`}
                  aria-label="Light appearance"
                >
                  {I.sun}
                </button>
                <button
                  type="button"
                  onClick={() => setAppTheme("dark")}
                  className={`${styles.segSmallBtn} ${theme === "dark" ? styles.segSmallActive : ""}`}
                  aria-label="Dark appearance"
                >
                  {I.moon}
                </button>
              </div>
              <span className={styles.versionTag}>macOS UI</span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setAppTheme(theme === "dark" ? "light" : "dark")}
              className={styles.iconBtn}
              aria-label="Toggle appearance"
            >
              {theme === "dark" ? I.sun : I.moon}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={styles.mainCol}>
        <header className={styles.topbar}>
          <div className={styles.topLeft}>
            <button
              type="button"
              className={styles.mobileBtn}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              {I.menu}
            </button>
            <button
              type="button"
              className={styles.desktopCollapseBtn}
              onClick={() => setCollapsed((v) => !v)}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              {I.sidebar}
            </button>
            <div className={styles.breadcrumb}>
              <span className={styles.crumbMuted}>Admin</span>
              <span className={styles.crumbSlash}>/</span>
              <span className={styles.crumbActive}>Overview</span>
            </div>
          </div>

          <div className={styles.topRight}>
            <button
              type="button"
              className={styles.spotlightPill}
              onClick={() => setCmdOpen(true)}
              aria-label="Quick jump search"
            >
              {I.search}
              <span className={styles.spotlightLabel}>Search…</span>
              <kbd className={styles.kbd}>⌘K</kbd>
            </button>

            <Link href="/admin/messages" className={styles.iconBtn} title="Messages" aria-label="Messages">
              {I.bell}
              {stats.unreadMessagesCount > 0 && <span className={styles.bellDot} />}
            </Link>

            <button
              type="button"
              onClick={handleRefresh}
              className={styles.iconBtn}
              title="Refresh data"
              aria-label="Refresh data"
            >
              <span className={refreshing ? styles.spin : ""}>{I.refresh}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={styles.iconBtn}
              title="Sign out"
              aria-label="Sign out"
            >
              {I.logout}
            </button>

            <span className={styles.avatarCircle} title={userEmail}>
              {initials}
            </span>
          </div>
        </header>

        <main className={styles.workspace}>
          {/* Hero Header */}
          <div className={styles.pageHeader}>
            <div>
              <div className={styles.titleRow}>
                <h1 className={styles.pageTitle}>Overview</h1>
                <span className={styles.livePill}>
                  <i className={styles.liveDot} /> Synced
                </span>
              </div>
              <p className={styles.pageSub}>
                Welcome back, {displayName}. Your portfolio content and messages at a glance.
              </p>
            </div>

            <a href="/" target="_blank" rel="noopener noreferrer" className={styles.primaryPillBtn}>
              <span>View Portfolio</span>
              {I.external}
            </a>
          </div>

          <div className={styles.contentGrid}>
            <div className={styles.primaryCol}>
              {/* Unified Apple Grouped Inset KPI Card */}
              <section className={`${styles.card} ${styles.kpiGrid}`} aria-label="Key metrics">
                <Link href="/admin/projects" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Projects</span>
                  <span className={styles.kpiVal}>{stats.projectsCount}</span>
                  <span className={styles.kpiMetaBlue}>Full Reports</span>
                </Link>

                <Link href="/admin/experience" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Experiences</span>
                  <span className={styles.kpiVal}>{stats.experiencesCount}</span>
                  <span className={styles.kpiMetaBlue}>SIH &amp; Internships</span>
                </Link>

                <Link href="/admin/skills" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Skills</span>
                  <span className={styles.kpiVal}>{stats.skillsCount}</span>
                  <span className={styles.kpiMetaMuted}>Hardware &amp; Software</span>
                </Link>

                <Link href="/admin/messages" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Messages</span>
                  <span className={styles.kpiVal}>{stats.totalMessagesCount}</span>
                  <span className={stats.unreadMessagesCount > 0 ? styles.kpiMetaRed : styles.kpiMetaGreen}>
                    {stats.unreadMessagesCount > 0 ? `${stats.unreadMessagesCount} Unread` : "All Caught Up"}
                  </span>
                </Link>

                <Link href="/admin/certifications" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Certifications</span>
                  <span className={styles.kpiVal}>{stats.certificationsCount}</span>
                  <span className={styles.kpiMetaGreen}>Verified</span>
                </Link>

                <Link href="/admin/achievements" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Achievements</span>
                  <span className={styles.kpiVal}>{stats.achievementsCount}</span>
                  <span className={styles.kpiMetaMuted}>Honors &amp; Awards</span>
                </Link>
              </section>

              {/* Content Distribution Card */}
              <section className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h2 className={styles.cardTitle}>Content Library</h2>
                    <p className={styles.cardSubtitle}>{totalEntries} published entries across 7 sections</p>
                  </div>

                  <div className={styles.segmented} role="tablist" aria-label="View mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "chart"}
                      onClick={() => setViewMode("chart")}
                      className={`${styles.segBtn} ${viewMode === "chart" ? styles.segActive : ""}`}
                    >
                      Chart
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "table"}
                      onClick={() => setViewMode("table")}
                      className={`${styles.segBtn} ${viewMode === "table" ? styles.segActive : ""}`}
                    >
                      List
                    </button>
                  </div>
                </div>

                {viewMode === "chart" ? (
                  <div className={styles.barsArea}>
                    {chartSeries.map((item) => {
                      const heightPct = Math.max(8, Math.round((item.value / maxBar) * 100));
                      return (
                        <div key={item.label} className={styles.barCol}>
                          <span className={styles.barVal}>{item.value}</span>
                          <div className={styles.barTrack}>
                            <span
                              className={styles.barFill}
                              style={{ height: `${heightPct}%`, background: item.color }}
                            />
                          </div>
                          <span className={styles.barLbl}>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Section</th>
                          <th>Description</th>
                          <th>Items</th>
                          <th aria-label="Open" />
                        </tr>
                      </thead>
                      <tbody>
                        {cmsLinks.map((row) => (
                          <tr key={row.href}>
                            <td className={styles.cellStrong}>
                              <span className={styles.rowDot} style={{ background: row.color }} />
                              {row.label}
                            </td>
                            <td className={styles.cellMuted}>{row.desc}</td>
                            <td className={styles.numCell}>{row.count ?? 0}</td>
                            <td style={{ textAlign: "right" }}>
                              <Link href={row.href} className={styles.rowLink}>
                                Manage →
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Recent Messages Card */}
              <section className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.segmented} role="tablist" aria-label="Filter inbox">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={msgTab === "all"}
                      onClick={() => setMsgTab("all")}
                      className={`${styles.segBtn} ${msgTab === "all" ? styles.segActive : ""}`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={msgTab === "unread"}
                      onClick={() => setMsgTab("unread")}
                      className={`${styles.segBtn} ${msgTab === "unread" ? styles.segActive : ""}`}
                    >
                      Unread ({stats.unreadMessagesCount})
                    </button>
                  </div>

                  <Link href="/admin/messages" className={styles.rowLink}>
                    Open Inbox →
                  </Link>
                </div>

                {displayedMessages.length === 0 ? (
                  <div className={styles.emptyMsg}>
                    {msgTab === "unread" ? "You're all caught up — no unread messages." : "No messages yet."}
                  </div>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>From</th>
                          <th>Subject</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedMessages.map((msg) => {
                          const unread = msg.status === "unread";
                          return (
                            <tr key={msg.id}>
                              <td className={styles.numCellMuted}>
                                {unread && <i className={styles.unreadDot} />}
                                {formatDate(msg.created_at)}
                              </td>
                              <td className={styles.cellStrong}>{msg.name}</td>
                              <td className={styles.cellMuted}>{msg.subject || "No subject"}</td>
                              <td>
                                <Link
                                  href="/admin/messages"
                                  className={`${styles.statusPill} ${unread ? styles.pillWarn : styles.pillGood}`}
                                >
                                  {unread ? "Unread" : "Read"}
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>

            {/* Right Rail */}
            <aside className={styles.rightRail}>
              {/* Portfolio Health Ring Card */}
              <section className={styles.card}>
                <div className={styles.railHeader}>
                  <h2 className={styles.cardTitle}>Portfolio Health</h2>
                  <span className={styles.tinyPill}>{populatedSections}/7 Live</span>
                </div>

                <div className={styles.healthWell}>
                  <div>
                    <span className={styles.wellLabel}>Completeness</span>
                    <div className={styles.wellBig}>{completenessPct}%</div>
                    <span className={styles.wellMeta}>{totalEntries} total items</span>
                  </div>
                  <svg width="56" height="56" viewBox="0 0 56 56" className={styles.ringSvg} aria-hidden="true">
                    <circle cx="28" cy="28" r="22" className={styles.ringTrack} strokeWidth="5.5" fill="none" />
                    <circle
                      cx="28"
                      cy="28"
                      r="22"
                      className={styles.ringArc}
                      strokeWidth="5.5"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                      transform="rotate(-90 28 28)"
                    />
                  </svg>
                </div>

                <div className={styles.breakdownList}>
                  <div className={styles.breakdownRow}>
                    <span>Projects</span>
                    <strong>{stats.projectsCount}</strong>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Experiences</span>
                    <strong>{stats.experiencesCount}</strong>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Skills</span>
                    <strong>{stats.skillsCount}</strong>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Testimonials</span>
                    <strong>{stats.testimonialsCount}</strong>
                  </div>
                </div>
              </section>

              {/* Quick Actions Grouped Inset Card */}
              <section className={styles.card}>
                <div className={styles.railHeader}>
                  <h2 className={styles.cardTitle}>Quick Access</h2>
                </div>

                <div className={styles.actionList}>
                  <Link href="/admin/analytics" className={styles.actionRow}>
                    <span className={styles.actionIconWrap} style={{ background: "rgba(10, 132, 255, 0.14)", color: "#0a84ff" }}>
                      {I.analytics}
                    </span>
                    <span className={styles.actionText}>
                      <strong>Website Analytics</strong>
                      <small>Traffic &amp; visitor insights</small>
                    </span>
                    <span className={styles.actionChevron}>{I.arrow}</span>
                  </Link>

                  <Link href="/admin/guide" className={styles.actionRow}>
                    <span className={styles.actionIconWrap} style={{ background: "rgba(94, 92, 230, 0.14)", color: "#5e5ce6" }}>
                      {I.sparkles}
                    </span>
                    <span className={styles.actionText}>
                      <strong>Guide AI</strong>
                      <small>Knowledge base &amp; prompts</small>
                    </span>
                    <span className={styles.actionChevron}>{I.arrow}</span>
                  </Link>

                  <Link href="/admin/profile" className={styles.actionRow}>
                    <span className={styles.actionIconWrap} style={{ background: "rgba(48, 209, 88, 0.14)", color: "#30d158" }}>
                      {I.user}
                    </span>
                    <span className={styles.actionText}>
                      <strong>Profile &amp; Resume</strong>
                      <small>Bio, links &amp; CV PDF</small>
                    </span>
                    <span className={styles.actionChevron}>{I.arrow}</span>
                  </Link>
                </div>
              </section>
            </aside>
          </div>
        </main>
      </div>

      {/* Spotlight ⌘K Command Palette */}
      {cmdOpen && (
        <div
          className={styles.cmdOverlay}
          onClick={() => setCmdOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
        >
          <div className={styles.cmdBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.cmdSearchRow}>
              <span className={styles.cmdSearchIcon}>{I.search}</span>
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => {
                  setCmdQuery(e.target.value);
                  setCmdActiveIdx(0);
                }}
                onKeyDown={handleCmdKeyDown}
                placeholder="Jump to Projects, Analytics, Profile…"
                className={styles.cmdInput}
              />
              <button type="button" onClick={() => setCmdOpen(false)} className={styles.cmdEscBtn}>
                ESC
              </button>
            </div>
            <div className={styles.cmdList}>
              {filteredJump.map((item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.cmdItem} ${idx === cmdActiveIdx ? styles.cmdItemActive : ""}`}
                  onMouseEnter={() => setCmdActiveIdx(idx)}
                  onClick={() => setCmdOpen(false)}
                >
                  <span className={styles.cmdIcon}>{item.icon}</span>
                  <span className={styles.cmdLabel}>{item.label}</span>
                  <span className={styles.cmdGroup}>{item.group}</span>
                </Link>
              ))}
              {filteredJump.length === 0 && (
                <div className={styles.cmdEmpty}>No matching section found.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
