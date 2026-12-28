"use client";

import styles from "./ProjectReport.module.css";

const BENCHMARK_BARS = [
  { label: "Fixed", pdr: 50.5, delay: 6.22, color: "#64748b" },
  { label: "Random", pdr: 66.02, delay: 9.42, color: "#818cf8" },
  { label: "Threshold", pdr: 82.75, delay: 4.46, color: "#f59e0b" },
  { label: "RF-Only ML", pdr: 83.03, delay: 4.39, color: "#38bdf8" },
  { label: "Proposed", pdr: 97.7, delay: 3.16, color: "#10b981" },
];

const FAULT_SWEEP = [
  { pct: "0%", thresh: 83.08, rf: 82.75, prop: 97.92 },
  { pct: "10%", thresh: 81.31, rf: 81.75, prop: 95.14 },
  { pct: "20%", thresh: 80.55, rf: 80.25, prop: 93.06 },
  { pct: "30%", thresh: 78.39, rf: 78.61, prop: 90.33 },
];

export default function FactoryBenchmarkCharts() {
  const W = 400;
  const H = 225;
  const padL = 42;
  const padT = 22;
  const plotW = W - padL - 18;
  const plotH = H - padT - 34;

  const sweepPath = (vals: number[]) =>
    "M " +
    vals
      .map((v, i) => {
        const x = padL + (i / (vals.length - 1)) * plotW;
        const y = padT + plotH - ((v - 72) / 30) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" L ");

  return (
    <div className={styles.chartsGrid}>
      {/* PDR Comparison */}
      <figure className={styles.chartCard}>
        <figcaption className={styles.chartHeader}>
          <span className={styles.chartTitle}>50-Seed Monte Carlo PDR (%)</span>
          <span className={styles.chartMeta}>Higher is better • Proposed: 97.70% ± 1.19%</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.chartSvg} role="img" aria-label="Packet delivery ratio comparison across 5 channel switching methods">
          {[50, 75, 100].map((v) => {
            const y = padT + plotH - ((v - 40) / 65) * plotH;
            return (
              <g key={v}>
                <line x1={padL} y1={y} x2={W - 18} y2={y} className={styles.chartGridLine} />
                <text x={padL - 8} y={y + 4} textAnchor="end" className={styles.chartTick}>
                  {v}%
                </text>
              </g>
            );
          })}
          <line x1={padL} y1={padT + plotH} x2={W - 18} y2={padT + plotH} className={styles.chartAxis} />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className={styles.chartAxis} />
          {BENCHMARK_BARS.map((b, i) => {
            const slotW = plotW / BENCHMARK_BARS.length;
            const barW = 36;
            const cx = padL + slotW * i + slotW / 2;
            const barH = Math.max(8, ((b.pdr - 40) / 65) * plotH);
            const y = padT + plotH - barH;
            return (
              <g key={b.label}>
                <rect x={cx - barW / 2} y={y} width={barW} height={barH} rx="6" fill={b.color} opacity="0.92" />
                <text x={cx} y={y - 6} textAnchor="middle" className={styles.chartPeakLabel}>
                  {b.pdr.toFixed(1)}%
                </text>
                <text x={cx} y={H - 12} textAnchor="middle" className={styles.chartTick}>
                  {b.label}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>

      {/* Unscheduled Fault Robustness Sweep */}
      <figure className={styles.chartCard}>
        <figcaption className={styles.chartHeader}>
          <span className={styles.chartTitle}>Unscheduled Fault Sweep (30 Seeds)</span>
          <span className={styles.chartMeta}>Holds 90.33% PDR even at 30% off-schedule EMI</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.chartSvg} role="img" aria-label="PDR robustness under 0 to 30 percent unscheduled interference faults">
          {[75, 85, 95, 100].map((v) => {
            const y = padT + plotH - ((v - 72) / 30) * plotH;
            return (
              <g key={v}>
                <line x1={padL} y1={y} x2={W - 18} y2={y} className={styles.chartGridLine} />
                <text x={padL - 8} y={y + 4} textAnchor="end" className={styles.chartTick}>
                  {v}%
                </text>
              </g>
            );
          })}
          {FAULT_SWEEP.map((pt, i) => {
            const x = padL + (i / (FAULT_SWEEP.length - 1)) * plotW;
            return (
              <text key={pt.pct} x={x} y={H - 12} textAnchor="middle" className={styles.chartTick}>
                {pt.pct}
              </text>
            );
          })}
          <line x1={padL} y1={padT + plotH} x2={W - 18} y2={padT + plotH} className={styles.chartAxis} />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className={styles.chartAxis} />
          <path d={sweepPath(FAULT_SWEEP.map((d) => d.thresh))} fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeDasharray="4 4" />
          <path d={sweepPath(FAULT_SWEEP.map((d) => d.rf))} fill="none" stroke="#38bdf8" strokeWidth="2.4" />
          <path d={sweepPath(FAULT_SWEEP.map((d) => d.prop))} fill="none" stroke="#10b981" strokeWidth="2.8" />
          {FAULT_SWEEP.map((pt, i) => {
            const x = padL + (i / (FAULT_SWEEP.length - 1)) * plotW;
            const y = padT + plotH - ((pt.prop - 72) / 30) * plotH;
            return <circle key={pt.pct} cx={x} cy={y} r="4" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />;
          })}
        </svg>
        <div className={styles.chartLegend}>
          <span className={styles.legendItem}><i className={styles.legendDot} style={{ background: "#10b981" }} />Proposed</span>
          <span className={styles.legendItem}><i className={styles.legendDot} style={{ background: "#38bdf8" }} />RF-Only ML</span>
          <span className={styles.legendItem}><i className={styles.legendDot} style={{ background: "#f59e0b" }} />Threshold</span>
        </div>
      </figure>
    </div>
  );
}
