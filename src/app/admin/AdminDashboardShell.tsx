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
}

const I = {
  overview: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  ),
  search: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  ),
  analytics: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M7 16v-5M12 16V8M17 16v-3" />
    </svg>
  ),
  inbox: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2.5" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  layers: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 10 5-10 5L2 7Z" />
      <path d="m2 12 10 5 10-5" />
      <path d="m2 17 10 5 10-5" />
    </svg>
  ),
  sparkles: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.8 5.2a2 2 0 0 1-1.3 1.3L3.7 11.3l5.2 1.8a2 2 0 0 1 1.3 1.3l1.8 5.2 1.8-5.2a2 2 0 0 1 1.3-1.3l5.2-1.8-5.2-1.8a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  ),
  user: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  ),
  bell: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  sidebar: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <path d="M9 3v18" />
    </svg>
  ),
  refresh: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  ),
  external: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  ),
  table: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M3 15h18M9 3v18" />
    </svg>
  ),
  sun: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  moon: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  ),
  chevron: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  menu: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  logout: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </svg>
  ),
  arrow: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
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
      setTimeout(() => cmdInputRef.current?.focus(), 20);
    }
  }, [cmdOpen]);

  const setAppTheme = (next: "light" | "dark") => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // ignore storage failure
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
      setTimeout(() => setRefreshing(false), 420);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  };

  const cmsLinks: CmsLink[] = useMemo(
    () => [
      { label: "Projects", href: "/admin/projects", count: stats.projectsCount, desc: "Portfolio builds, reports & demos" },
      { label: "Experience", href: "/admin/experience", count: stats.experiencesCount, desc: "Hackathons, internships & roles" },
      { label: "Skills", href: "/admin/skills", count: stats.skillsCount, desc: "Hardware, EDA & software stack" },
      { label: "Education", href: "/admin/education", count: stats.educationCount, desc: "Academic degrees & timeline" },
      { label: "Certifications", href: "/admin/certifications", count: stats.certificationsCount, desc: "Verified courses & credentials" },
      { label: "Achievements", href: "/admin/achievements", count: stats.achievementsCount, desc: "Awards, honors & milestones" },
      { label: "Testimonials", href: "/admin/testimonials", count: stats.testimonialsCount, desc: "Approvals & reviews" },
    ],
    [stats]
  );

  const allJumpItems = useMemo(
    () => [
      { label: "Overview", href: "/admin", group: "Primary", icon: I.overview as ReactNode },
      { label: "Analytics", href: "/admin/analytics", group: "Primary", icon: I.analytics as ReactNode },
      { label: "Messages", href: "/admin/messages", group: "Primary", icon: I.inbox as ReactNode },
      { label: "Profile", href: "/admin/profile", group: "Settings", icon: I.user as ReactNode },
      { label: "Guide AI", href: "/admin/guide", group: "Intelligence", icon: I.sparkles as ReactNode },
      ...cmsLinks.map((c) => ({ label: c.label, href: c.href, group: "Content CMS", icon: I.layers as ReactNode })),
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
  const ringCircumference = 2 * Math.PI * 19;
  const ringOffset = ringCircumference * (1 - completenessPct / 100);

  const maxBar = Math.max(
    1,
    stats.projectsCount,
    stats.skillsCount,
    stats.experiencesCount,
    stats.educationCount,
    stats.certificationsCount,
    stats.achievementsCount,
    stats.testimonialsCount
  );

  const chartSeries = [
    { label: "Skills", value: stats.skillsCount, color: "#1d62de" },
    { label: "Projects", value: stats.projectsCount, color: "#d4932c" },
    { label: "Certs", value: stats.certificationsCount, color: "#d4486f" },
    { label: "Awards", value: stats.achievementsCount, color: "#1f8a4c" },
    { label: "Reviews", value: stats.testimonialsCount, color: "#6a45d4" },
    { label: "Exp.", value: stats.experiencesCount, color: "#0284c7" },
    { label: "Edu.", value: stats.educationCount, color: "#64748b" },
  ];

  const displayedMessages = useMemo(() => {
    const list = stats.recentMessages || [];
    if (msgTab === "unread") return list.filter((m) => m.status === "unread");
    return list;
  }, [stats.recentMessages, msgTab]);

  const initials = (userEmail?.slice(0, 2) || "SA").toUpperCase();
  const displayName = userEmail?.split("@")[0]?.replace(/[._-]/g, " ") || "Shreyas";

  return (
    <div className={`${styles.ksShell} ${theme === "dark" ? styles.ksDark : styles.ksLight} ${collapsed ? styles.ksCollapsed : ""}`}>
      {mobileOpen && (
        <button
          type="button"
          className={styles.mobileScrim}
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Kestrel Left Sidebar (248px) */}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandHeader}>
          <Link href="/admin" className={styles.brandLink} onClick={() => setMobileOpen(false)}>
            <span className={styles.brandBadge}>SA</span>
            {!collapsed && <span className={styles.brandWordmark}>Shreyas</span>}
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
                <span className={styles.navDotLive} aria-label="Live" />
              </>
            )}
          </Link>

          <Link href="/admin/messages" className={styles.navItem} title="Messages">
            <span className={styles.navIcon}>{I.inbox}</span>
            {!collapsed && (
              <>
                <span className={styles.navLabel}>Messages</span>
                {stats.unreadMessagesCount > 0 && (
                  <span className={styles.navPillAlert}>{stats.unreadMessagesCount}</span>
                )}
              </>
            )}
          </Link>

          {/* Kestrel-style expandable tree with vertical guide line */}
          <div className={styles.treeSection}>
            <button
              type="button"
              className={styles.navItem}
              onClick={() => (collapsed ? setCollapsed(false) : setCmsOpen((v) => !v))}
              aria-expanded={cmsOpen}
              title="Portfolio CMS"
            >
              <span className={styles.navIcon}>{I.layers}</span>
              {!collapsed && (
                <>
                  <span className={styles.navLabel}>Portfolio CMS</span>
                  <span className={`${styles.treeChevron} ${cmsOpen ? styles.treeChevronOpen : ""}`}>
                    {I.chevron}
                  </span>
                </>
              )}
            </button>

            {!collapsed && cmsOpen && (
              <div className={styles.treeList}>
                {cmsLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={styles.treeItem}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>{item.label}</span>
                    {item.count !== undefined && (
                      <span className={styles.treeCount}>{item.count}</span>
                    )}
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

        {/* Bottom Theme Segmented Toggle + Version Tag */}
        <div className={styles.sidebarFooter}>
          {!collapsed ? (
            <>
              <div className={styles.themeSwitch} role="group" aria-label="Color theme">
                <button
                  type="button"
                  onClick={() => setAppTheme("light")}
                  className={`${styles.themeBtn} ${theme === "light" ? styles.themeBtnActive : ""}`}
                  aria-label="Light mode"
                >
                  {I.sun}
                </button>
                <button
                  type="button"
                  onClick={() => setAppTheme("dark")}
                  className={`${styles.themeBtn} ${theme === "dark" ? styles.themeBtnActive : ""}`}
                  aria-label="Dark mode"
                >
                  {I.moon}
                </button>
              </div>
              <span className={styles.versionTag}>v2.4</span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setAppTheme(theme === "dark" ? "light" : "dark")}
              className={styles.iconBtn}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? I.sun : I.moon}
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className={styles.mainCol}>
        {/* Kestrel Topbar (64px) */}
        <header className={styles.topbar}>
          <div className={styles.topLeft}>
            <button
              type="button"
              className={styles.mobileBtn}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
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
              <span className={styles.crumbMuted}>Shreyas Studio</span>
              <span className={styles.crumbSlash}>/</span>
              <span className={styles.crumbActive}>Overview</span>
            </div>
          </div>

          <div className={styles.topRight}>
            <button
              type="button"
              className={styles.searchPill}
              onClick={() => setCmdOpen(true)}
              aria-label="Quick search"
            >
              {I.search}
              <span className={styles.searchText}>Jump to…</span>
              <kbd className={styles.kbd}>⌘K</kbd>
            </button>

            <Link href="/admin/messages" className={styles.iconBtn} title="Inbox notifications" aria-label="Inbox notifications">
              {I.bell}
              {stats.unreadMessagesCount > 0 && <span className={styles.bellDot} />}
            </Link>

            <button
              type="button"
              onClick={handleRefresh}
              className={styles.iconBtn}
              title="Refresh cached data"
              aria-label="Refresh cached data"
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

            <span className={styles.avatarPill} title={userEmail}>{initials}</span>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className={styles.workspace}>
          {/* Page Header */}
          <div className={styles.pageHeader}>
            <div>
              <div className={styles.titleRow}>
                <h1 className={styles.pageTitle}>Overview</h1>
                <span className={styles.liveChip}>
                  <i className={styles.liveDot} /> Live
                </span>
              </div>
              <p className={styles.pageSub}>
                Welcome back, {displayName}. Projects, experiences, skills and messages across every connected table.
              </p>
            </div>

            <a href="/" target="_blank" rel="noopener noreferrer" className={styles.datePill}>
              <span>View live site</span>
              {I.external}
            </a>
          </div>

          {/* Kestrel 2-Column Workspace Grid */}
          <div className={styles.contentGrid}>
            {/* Left Primary Column */}
            <div className={styles.primaryCol}>
              {/* Signature Kestrel Unified 6-KPI Card with Internal Hairlines */}
              <section className={`${styles.ksCard} ${styles.kpiCardWrap}`} aria-label="Key metrics">
                <Link href="/admin/projects" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Projects</span>
                  <div className={styles.kpiValRow}>
                    <span className={styles.kpiVal}>{stats.projectsCount}</span>
                    <span className={styles.kpiDeltaGood}>Published</span>
                  </div>
                </Link>

                <Link href="/admin/experience" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Experiences</span>
                  <div className={styles.kpiValRow}>
                    <span className={styles.kpiVal}>{stats.experiencesCount}</span>
                    <span className={styles.kpiDeltaGood}>SIH &amp; Intern</span>
                  </div>
                </Link>

                <Link href="/admin/skills" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Skills</span>
                  <div className={styles.kpiValRow}>
                    <span className={styles.kpiVal}>{stats.skillsCount}</span>
                    <span className={styles.kpiDeltaGood}>Silicon Stack</span>
                  </div>
                </Link>

                <Link href="/admin/messages" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Messages</span>
                  <div className={styles.kpiValRow}>
                    <span className={styles.kpiVal}>{stats.totalMessagesCount}</span>
                    <span className={stats.unreadMessagesCount > 0 ? styles.kpiDeltaBad : styles.kpiDeltaGood}>
                      {stats.unreadMessagesCount > 0 ? `${stats.unreadMessagesCount} unread` : "All read"}
                    </span>
                  </div>
                </Link>

                <Link href="/admin/certifications" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Certifications</span>
                  <div className={styles.kpiValRow}>
                    <span className={styles.kpiVal}>{stats.certificationsCount}</span>
                    <span className={styles.kpiDeltaMuted}>Verified</span>
                  </div>
                </Link>

                <Link href="/admin/achievements" className={styles.kpiCell}>
                  <span className={styles.kpiLabel}>Achievements</span>
                  <div className={styles.kpiValRow}>
                    <span className={styles.kpiVal}>{stats.achievementsCount}</span>
                    <span className={styles.kpiDeltaMuted}>Honors</span>
                  </div>
                </Link>
              </section>

              {/* Kestrel Content Trends / Distribution Card */}
              <section className={styles.ksCard}>
                <div className={styles.cardHeaderRow}>
                  <div className={styles.cardTitleGroup}>
                    <h2 className={styles.cardTitle}>Content overview</h2>
                    <span className={styles.cardMetaMuted}>{totalEntries} total entries</span>
                  </div>

                  <div className={styles.cardControls}>
                    <button
                      type="button"
                      onClick={() => setViewMode(viewMode === "chart" ? "table" : "chart")}
                      className={`${styles.ctrlBtn} ${viewMode === "table" ? styles.ctrlBtnActive : ""}`}
                    >
                      {I.table}
                      <span>{viewMode === "chart" ? "Table" : "Chart"}</span>
                    </button>
                  </div>
                </div>

                {viewMode === "chart" ? (
                  <>
                    <div className={styles.seriesLegend}>
                      {chartSeries.slice(0, 5).map((s) => (
                        <span key={s.label} className={styles.legendItem}>
                          <i className={styles.legendDot} style={{ background: s.color }} />
                          <span>{s.label}</span>
                        </span>
                      ))}
                    </div>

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
                  </>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.ksTable}>
                      <thead>
                        <tr>
                          <th>Module</th>
                          <th>Purpose</th>
                          <th>Records</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cmsLinks.map((row) => (
                          <tr key={row.href}>
                            <td className={styles.cellStrong}>{row.label}</td>
                            <td className={styles.cellMuted}>{row.desc}</td>
                            <td className={styles.numCell}>{row.count ?? 0}</td>
                            <td>
                              <Link href={row.href} className={styles.rowLink}>
                                Open →
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Kestrel Recent Inbox Table Card */}
              <section className={styles.ksCard}>
                <div className={styles.tableHeaderBar}>
                  <div className={styles.underlineTabs} role="tablist" aria-label="Filter inbox">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={msgTab === "all"}
                      onClick={() => setMsgTab("all")}
                      className={`${styles.uTab} ${msgTab === "all" ? styles.uTabActive : ""}`}
                    >
                      All messages
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={msgTab === "unread"}
                      onClick={() => setMsgTab("unread")}
                      className={`${styles.uTab} ${msgTab === "unread" ? styles.uTabActive : ""}`}
                    >
                      Unread ({stats.unreadMessagesCount})
                    </button>
                  </div>
                  <Link href="/admin/messages" className={styles.rowLink}>
                    Manage inbox →
                  </Link>
                </div>

                {displayedMessages.length === 0 ? (
                  <div className={styles.emptyMsg}>
                    {msgTab === "unread" ? "No unread messages right now." : "No messages received yet."}
                  </div>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.ksTable}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Sender</th>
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
                                {unread && <i className={styles.inlineBlueDot} />}
                                {formatDate(msg.created_at)}
                              </td>
                              <td className={styles.cellStrong}>{msg.name}</td>
                              <td className={styles.cellMuted}>{msg.subject || "No subject"}</td>
                              <td>
                                <Link
                                  href="/admin/messages"
                                  className={`${styles.statusPill} ${unread ? styles.pillWarn : styles.pillGood}`}
                                >
                                  {unread ? "Needs review" : "Read"}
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

            {/* Kestrel Right Rail (320px) */}
            <aside className={styles.rightRail}>
              {/* Card 1: Portfolio Health (mirrors Kestrel's Instagram card with wells + progress ring) */}
              <section className={styles.ksCard}>
                <div className={styles.cardHeaderRow}>
                  <h2 className={styles.cardTitle}>Portfolio</h2>
                  <span className={styles.tinyChip}>CMS</span>
                </div>

                <div className={styles.well}>
                  <span className={styles.wellLabel}>Total Entries</span>
                  <div className={styles.wellValRow}>
                    <span className={styles.wellVal}>{totalEntries}</span>
                    <span className={styles.kpiDeltaGood}>Live</span>
                  </div>
                </div>

                <div className={`${styles.well} ${styles.wellSplit}`}>
                  <div>
                    <span className={styles.wellLabel}>Completeness</span>
                    <div className={styles.wellValRow}>
                      <span className={styles.wellVal}>{completenessPct}%</span>
                      <span className={styles.kpiDeltaMuted}>{populatedSections}/7</span>
                    </div>
                  </div>
                  <svg width="46" height="46" viewBox="0 0 46 46" className={styles.ringSvg} aria-hidden="true">
                    <circle cx="23" cy="23" r="19" className={styles.ringTrack} strokeWidth="4.5" fill="none" />
                    <circle
                      cx="23"
                      cy="23"
                      r="19"
                      className={styles.ringArc}
                      strokeWidth="4.5"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                      transform="rotate(-90 23 23)"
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

              {/* Card 2: Analytics & Quick Links (mirrors Kestrel's X.com card) */}
              <section className={styles.ksCard}>
                <div className={styles.cardHeaderRow}>
                  <h2 className={styles.cardTitle}>Live Systems</h2>
                  <span className={styles.tinyChip}>24H</span>
                </div>

                <Link href="/admin/analytics" className={`${styles.well} ${styles.wellLink}`}>
                  <span className={styles.wellLabel}>Website Analytics</span>
                  <div className={styles.wellValRow}>
                    <span className={styles.wellValSmall}>Open report</span>
                    <span className={styles.kpiDeltaGood}>Live →</span>
                  </div>
                </Link>

                <div className={styles.miniBars} aria-hidden="true">
                  {[38, 22, 48, 30, 74, 24, 34].map((h, idx) => (
                    <span key={idx} className={styles.miniBarCol} style={{ height: `${h}%` }} />
                  ))}
                </div>

                <div className={styles.railQuickLinks}>
                  <Link href="/admin/guide" className={styles.railActionLink}>
                    <span>Guide AI Assistant</span>
                    {I.arrow}
                  </Link>
                  <Link href="/admin/profile" className={styles.railActionLink}>
                    <span>Edit Profile &amp; Resume</span>
                    {I.arrow}
                  </Link>
                </div>
              </section>
            </aside>
          </div>
        </main>
      </div>

      {/* ⌘K Command Palette */}
      {cmdOpen && (
        <div
          className={styles.cmdOverlay}
          onClick={() => setCmdOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div className={styles.cmdBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.cmdSearchRow}>
              <span className={styles.cmdSearchIcon}>{I.search}</span>
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to any page or module…"
                className={styles.cmdInput}
              />
              <kbd className={styles.kbd}>ESC</kbd>
            </div>
            <div className={styles.cmdList}>
              {filteredJump.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={styles.cmdItem}
                  onClick={() => setCmdOpen(false)}
                >
                  <span className={styles.cmdIcon}>{item.icon}</span>
                  <span className={styles.cmdLabel}>{item.label}</span>
                  <span className={styles.cmdGroup}>{item.group}</span>
                </Link>
              ))}
              {filteredJump.length === 0 && (
                <div className={styles.cmdEmpty}>No matching route found.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
