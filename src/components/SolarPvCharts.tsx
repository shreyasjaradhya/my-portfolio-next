"use client";

import styles from "./ProjectReport.module.css";

const IS_SAT = 1e-9;
const VT = 1.5;

const IRRADIANCE_CURVES = [
  { label: "1000 W/m²", iph: 8.5, color: "#ff9f43", pmp: 240.66, vmp: 29.74 },
  { label: "800 W/m²", iph: 6.8, color: "#38bdf8", pmp: 190.36, vmp: 29.42 },
  { label: "600 W/m²", iph: 5.1, color: "#a78bfa", pmp: 140.68, vmp: 29.01 },
];

function buildIVPath(iph: number, w: number, h: number, padL: number, padT: number) {
  const plotW = w - padL - 18;
  const plotH = h - padT - 30;
  const pts: string[] = [];
  for (let v = 0; v <= 36; v += 0.25) {
    const i = Math.max(0, iph - IS_SAT * (Math.exp(v / VT) - 1));
    const x = padL + (v / 38) * plotW;
    const y = padT + plotH - (i / 9.5) * plotH;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

function buildPVPath(iph: number, w: number, h: number, padL: number, padT: number) {
  const plotW = w - padL - 18;
  const plotH = h - padT - 30;
  const pts: string[] = [];
  for (let v = 0; v <= 36; v += 0.25) {
    const i = Math.max(0, iph - IS_SAT * (Math.exp(v / VT) - 1));
    const p = v * i;
    const x = padL + (v / 38) * plotW;
    const y = padT + plotH - (p / 270) * plotH;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

export default function SolarPvCharts() {
  const W = 400;
  const H = 225;
  const padL = 42;
  const padT = 18;
  const plotW = W - padL - 18;
  const plotH = H - padT - 30;

  const fftBars = [
    { freq: 50, mag: 325.27, label: "50 Hz", sub: "V₁ ≈ 325.6 V", color: "#38bdf8" },
    { freq: 150, mag: 35.0, label: "150 Hz", sub: "V₃ ≈ 35.6 V", color: "#ff9f43" },
    { freq: 250, mag: 20.0, label: "250 Hz", sub: "V₅ ≈ 20.3 V", color: "#f472b6" },
  ];

  return (
    <div className={styles.chartsGrid}>
      {/* I-V Characteristics */}
      <figure className={styles.chartCard}>
        <figcaption className={styles.chartHeader}>
          <span className={styles.chartTitle}>I–V Characteristics (Single-Diode Model)</span>
          <span className={styles.chartMeta}>V: 0–38 V • I_sc: 8.5 / 6.8 / 5.1 A</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.chartSvg} role="img" aria-label="Solar PV I-V characteristics at 1000, 800, and 600 watts per square meter">
          {[0, 2, 4, 6, 8].map((curr) => {
            const y = padT + plotH - (curr / 9.5) * plotH;
            return (
              <g key={curr}>
                <line x1={padL} y1={y} x2={W - 18} y2={y} className={styles.chartGridLine} />
                <text x={padL - 8} y={y + 4} textAnchor="end" className={styles.chartTick}>
                  {curr} A
                </text>
              </g>
            );
          })}
          {[0, 10, 20, 30].map((volt) => {
            const x = padL + (volt / 38) * plotW;
            return (
              <text key={volt} x={x} y={H - 10} textAnchor="middle" className={styles.chartTick}>
                {volt} V
              </text>
            );
          })}
          <line x1={padL} y1={padT + plotH} x2={W - 18} y2={padT + plotH} className={styles.chartAxis} />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className={styles.chartAxis} />
          {IRRADIANCE_CURVES.map((c) => (
            <path
              key={c.label}
              d={buildIVPath(c.iph, W, H, padL, padT)}
              fill="none"
              stroke={c.color}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          ))}
        </svg>
        <div className={styles.chartLegend}>
          {IRRADIANCE_CURVES.map((c) => (
            <span key={c.label} className={styles.legendItem}>
              <i className={styles.legendDot} style={{ background: c.color }} />
              {c.label}
            </span>
          ))}
        </div>
      </figure>

      {/* P-V Characteristics */}
      <figure className={styles.chartCard}>
        <figcaption className={styles.chartHeader}>
          <span className={styles.chartTitle}>P–V Characteristics &amp; MPP Locus</span>
          <span className={styles.chartMeta}>P_mp: 240.66 / 190.36 / 140.68 W</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.chartSvg} role="img" aria-label="Solar PV P-V characteristics showing maximum power points at 1000, 800, and 600 watts per square meter">
          {[0, 60, 120, 180, 240].map((pwr) => {
            const y = padT + plotH - (pwr / 270) * plotH;
            return (
              <g key={pwr}>
                <line x1={padL} y1={y} x2={W - 18} y2={y} className={styles.chartGridLine} />
                <text x={padL - 8} y={y + 4} textAnchor="end" className={styles.chartTick}>
                  {pwr}
                </text>
              </g>
            );
          })}
          {[0, 10, 20, 30].map((volt) => {
            const x = padL + (volt / 38) * plotW;
            return (
              <text key={volt} x={x} y={H - 10} textAnchor="middle" className={styles.chartTick}>
                {volt} V
              </text>
            );
          })}
          <line x1={padL} y1={padT + plotH} x2={W - 18} y2={padT + plotH} className={styles.chartAxis} />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className={styles.chartAxis} />
          {IRRADIANCE_CURVES.map((c) => {
            const mx = padL + (c.vmp / 38) * plotW;
            const my = padT + plotH - (c.pmp / 270) * plotH;
            return (
              <g key={c.label}>
                <path
                  d={buildPVPath(c.iph, W, H, padL, padT)}
                  fill="none"
                  stroke={c.color}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx={mx} cy={my} r="4.5" fill={c.color} stroke="#ffffff" strokeWidth="1.5" />
              </g>
            );
          })}
        </svg>
        <div className={styles.chartLegend}>
          {IRRADIANCE_CURVES.map((c) => (
            <span key={c.label} className={styles.legendItem}>
              <i className={styles.legendDot} style={{ background: c.color }} />
              {c.pmp.toFixed(2)} W
            </span>
          ))}
        </div>
      </figure>

      {/* FFT Spectrum Summary */}
      <figure className={`${styles.chartCard} ${styles.chartCardWide}`}>
        <figcaption className={styles.chartHeader}>
          <span className={styles.chartTitle}>Single-Sided FFT Harmonic Spectrum (0–400 Hz)</span>
          <span className={styles.chartMeta}>F_s = 10 kHz • 100 ms window • THD ≈ 12.6% (Target 12.39%, IEEE 519 limit: 5%)</span>
        </figcaption>
        <svg viewBox="0 0 760 210" className={styles.chartSvg} role="img" aria-label="FFT frequency spectrum showing 50 Hz fundamental at 325.27 V, 150 Hz 3rd harmonic at 35 V, and 250 Hz 5th harmonic at 20 V">
          {[0, 100, 200, 300].map((v) => {
            const y = 172 - (v / 360) * 145;
            return (
              <g key={v}>
                <line x1="56" y1={y} x2="736" y2={y} className={styles.chartGridLine} />
                <text x="48" y={y + 4} textAnchor="end" className={styles.chartTick}>
                  {v} V
                </text>
              </g>
            );
          })}
          {[0, 50, 100, 150, 200, 250, 300, 350, 400].map((f) => {
            const x = 56 + (f / 400) * 680;
            return (
              <text key={f} x={x} y="194" textAnchor="middle" className={styles.chartTick}>
                {f} Hz
              </text>
            );
          })}
          <line x1="56" y1="172" x2="736" y2="172" className={styles.chartAxis} />
          <line x1="56" y1="22" x2="56" y2="172" className={styles.chartAxis} />
          {/* Harmonic bars */}
          {fftBars.map((bar) => {
            const x = 56 + (bar.freq / 400) * 680;
            const barH = (bar.mag / 360) * 145;
            const y = 172 - barH;
            return (
              <g key={bar.freq}>
                <rect x={x - 16} y={y} width="32" height={barH} rx="6" fill={bar.color} opacity="0.92" />
                <text x={x} y={y - 8} textAnchor="middle" className={styles.chartPeakLabel}>
                  {bar.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    </div>
  );
}
