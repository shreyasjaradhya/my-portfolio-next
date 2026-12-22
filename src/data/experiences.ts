import type { Experience } from "@/lib/supabase/types";

export interface ExperiencePhoto {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
}

export interface ExperienceDetail {
  id: string;
  badge: string;
  eventLabel: string;
  dateLabel: string;
  locationLabel: string;
  subtitle: string;
  liveUrl?: string;
  videoUrl?: string;
  pitchDeckUrl?: string;
  pitchDeckName?: string;
  reportPdfUrl?: string;
  reportPdfName?: string;
  photos: ExperiencePhoto[];
  metadata: { label: string; value: string }[];
  overview: string;
  problemStatement: string;
  architectureStages: { step: string; title: string; detail: string }[];
  riskSignals: { title: string; detail: string }[];
  portals: { name: string; purpose: string }[];
  techStack: { category: string; tools: string }[];
  impactAndBenefits: string[];
  limitationsAndFuture: string[];
  references: { label: string; detail: string; url?: string }[];
}

export const EXPERIENCE_DETAILS: Record<string, ExperienceDetail> = {
  "smart-india-hackathon-2026-civic-sentinel": {
    id: "smart-india-hackathon-2026-civic-sentinel",
    badge: "Smart India Hackathon 2026",
    eventLabel: "Phase I — Internal Hackathon • Team ID 124653",
    dateLabel: "August 29, 2026",
    locationLabel: "NMAM Institute of Technology, Nitte (SMV 51, Dr. M. Visvesvaraya Block)",
    subtitle:
      "Civic Sentinel (MPLADS Sentinel): an AI-powered early-warning and explainable risk intelligence layer over e-SAKSHI to detect anomalies, fraud, and inefficiencies in MPLAD Scheme implementation.",
    liveUrl: "https://civic-sentinel-ai.vercel.app/",
    videoUrl: "https://youtu.be/q9lyEGdKg_c",
    pitchDeckUrl: "/docs/Civic-Sentinel-SIH-2026-Presentation.pdf",
    pitchDeckName: "Civic-Sentinel-SIH-2026-Presentation.pdf",
    reportPdfUrl: "/docs/Civic-Sentinel-SIH-2026-Report.pdf",
    reportPdfName: "Civic-Sentinel-SIH-2026-Report.pdf",
    photos: [
      {
        src: "/images/experiences/sih-2026-team-stage.webp",
        alt: "Team Civic Sentinel at Smart India Hackathon 2026 Phase I Internal Hackathon inauguration screen at NMAMIT, Nitte",
        caption: "Team Civic Sentinel at the SIH 2026 Phase I Internal Hackathon inauguration (SMV 51, NMAMIT, Nitte).",
        objectPosition: "center 35%",
      },
      {
        src: "/images/experiences/sih-2026-live-pitch.webp",
        alt: "Team Civic Sentinel presenting Problem Statement SIH26102 to the judging panel",
        caption: "Live pitch to the evaluation panel on August 29, 2026 — Problem Statement SIH26102 (Smart Automation).",
        objectPosition: "center 30%",
      },
      {
        src: "/images/experiences/sih-2026-team-outdoor.webp",
        alt: "Team Civic Sentinel six-member outdoor group photo at NMAMIT campus",
        caption: "Team Civic Sentinel (Team ID 124653) — 6-member squad competing at SIH 2026.",
        objectPosition: "center 20%",
      },
    ],
    metadata: [
      { label: "Problem Statement", value: "SIH26102 (Software)" },
      { label: "Theme", value: "Smart Automation" },
      { label: "Organization", value: "MoSPI — Data Informatics & Innovation Division (DIID)" },
      { label: "Team", value: "Civic Sentinel (Team ID: 124653)" },
      { label: "Hackathon Date", value: "August 29, 2026" },
      { label: "Venue", value: "NMAMIT, Nitte, Karnataka" },
    ],
    overview:
      "MPLADS Sentinel operates alongside the existing e-SAKSHI ecosystem as a proactive, explainable AI intelligence layer. Rather than replacing human judgment, it continuously analyzes financial, execution, and geospatial data to generate dynamic 0–100 risk scores with supporting evidence and recommended verification actions for authorized officials.",
    problemStatement:
      "Development of an AI-powered system to detect anomalies, fraud, and inefficiencies in MPLAD Scheme implementation regd. — enabling MPs, District Authorities, State Nodal Authorities, and the Ministry to spot unusual financial behavior, prolonged inactivity, duplicate works, and payment-progress mismatches early.",
    architectureStages: [
      { step: "01", title: "Data Source (e-SAKSHI / MPLADS)", detail: "Ingests sanction, expenditure, and progress records (representative prototype data in demo)." },
      { step: "02", title: "Data Processing", detail: "Cleaning, schema validation, and feature engineering via Pandas and NumPy." },
      { step: "03", title: "AI / ML + Rule Engine", detail: "Evaluates delay, cost anomaly, duplicate similarity, payment-progress mismatch, and inactivity risks." },
      { step: "04", title: "Dynamic Risk Scoring", detail: "Computes an aggregated 0–100 overall risk score per project with Low/Medium/High/Critical tiers." },
      { step: "05", title: "Explainable AI Layer", detail: "Surfaces contributing evidence signals and recommended verification actions ('Why is this project flagged?')." },
      { step: "06", title: "Alert & Role-Based Assignment", detail: "Routes alerts to the responsible administrative authority (MP, District, State, Ministry)." },
      { step: "07", title: "Decision Dashboard & GIS", detail: "Visualizes risk breakdowns, timelines, financial charts, and Leaflet geospatial risk clusters across India." },
      { step: "08", title: "Human-in-the-Loop Review", detail: "Authorized officials verify findings: Mark Under Review, Escalate, or Resolve (Valid/False Positive)." },
      { step: "09", title: "Feedback & Continuous Learning", detail: "Verified outcomes feed back to recalibrate rules and improve future model accuracy." },
    ],
    riskSignals: [
      { title: "Delay Risk Detection", detail: "Compares expected vs. actual physical progress over elapsed timeline to flag schedule slip." },
      { title: "Cost & Financial Anomalies", detail: "Uses unsupervised models (Isolation Forest) to detect statistically unusual expenditure patterns." },
      { title: "Duplicate / Similarity Risk", detail: "NLP similarity (TF-IDF & Sentence Transformers) paired with location and category checks." },
      { title: "Activity / Inactivity Risk", detail: "Flags works lacking meaningful progress updates for prolonged durations." },
      { title: "Payment–Progress Mismatch", detail: "Highlights payouts significantly outpacing reported physical completion." },
      { title: "Geospatial Intelligence (GIS)", detail: "Maps project coordinates to spot clustering, overlapping works, and regional risk hotspots." },
    ],
    portals: [
      { name: "System Administrator", purpose: "Portfolio-wide KPIs, Risk Center directory, Explainable AI drill-downs, Alert Inbox, and GIS map." },
      { name: "Govt Authority (MPLADS Monitor)", purpose: "District-level operational control, pending tender assignments, and project verification." },
      { name: "Contractor Portal (Submit Bills)", purpose: "Smart AI bill parsing that compares submitted invoices against AI baseline estimates plus geo-tagged photos." },
      { name: "Citizen Transparency Portal", purpose: "Public progress cards, sanctioned budgets, and an AI-prioritized community petition portal." },
    ],
    techStack: [
      { category: "Frontend / Dashboard", tools: "React.js, Tailwind CSS, Leaflet" },
      { category: "Backend / APIs", tools: "Python, FastAPI, REST APIs" },
      { category: "Database & GIS", tools: "PostgreSQL, PostGIS, pgvector" },
      { category: "AI / Machine Learning", tools: "Python, Scikit-learn, XGBoost, Sentence Transformers" },
      { category: "RAG / Document AI", tools: "LlamaIndex, pgvector, PyMuPDF, OCR" },
      { category: "Data & Deployment", tools: "Pandas, NumPy, Docker, AWS / GCP" },
    ],
    impactAndBenefits: [
      "Shifts governance from reactive post-failure inspection to proactive, risk-prioritized monitoring.",
      "Reduces manual verification overhead by directing officials straight to the highest-risk projects.",
      "Introduces Estimate Intelligence and automated AI bill parsing to flag potential overbilling early.",
      "Strengthens public transparency through citizen-facing dashboards and petition prioritization.",
    ],
    limitationsAndFuture: [
      "Prototype runs on representative/mocked datasets; production requires live authorized e-SAKSHI API integration.",
      "Risk flags never constitute autonomous fraud accusations — authorized human verification remains mandatory.",
      "Planned enhancements: deeper OCR invoice verification, Project Health Passports, smart inspection routing, and continuous feedback retraining.",
    ],
    references: [
      { label: "Live Prototype", detail: "Civic Sentinel interactive demo website", url: "https://civic-sentinel-ai.vercel.app/" },
      { label: "Video Demo", detail: "Civic Sentinel walkthrough video", url: "https://youtu.be/q9lyEGdKg_c" },
      { label: "SIH Sources", detail: "MPLADS Guidelines 2023, eSAKSHI MPLADS Portal, CAG Audit Reports (Performance & Compliance), and MoSPI Annual Report 2023–24." },
    ],
  },
};

export const SUPPLEMENTAL_EXPERIENCES: Experience[] = [
  {
    id: "smart-india-hackathon-2026-civic-sentinel",
    title: "Smart India Hackathon 2026 — Team Civic Sentinel",
    organization: "SIH 2026 • PS SIH26102",
    location: "NMAMIT, Nitte, Karnataka",
    start_date: "2026-08-29",
    end_date: "2026-08-29",
    description:
      "Built Civic Sentinel (civic-sentinel-ai.vercel.app) for MoSPI Problem Statement SIH26102: an explainable AI risk-intelligence layer over e-SAKSHI featuring 0–100 anomaly scoring, GIS mapping, AI bill parsing, and 4 role-based portals.",
    technologies: [
      "React.js",
      "FastAPI",
      "PostgreSQL",
      "PostGIS",
      "Scikit-learn",
      "XGBoost",
      "LlamaIndex",
      "Leaflet",
    ],
    image_url: "/images/experiences/sih-2026-team-stage.webp",
    display_order: 0,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
];

export function isSupplementalExperienceId(id: string): boolean {
  return SUPPLEMENTAL_EXPERIENCES.some((e) => e.id === id);
}

export function mergeWithSupplementalExperiences(dbExperiences: Experience[]): Experience[] {
  const existingKeys = new Set(
    dbExperiences.map((e) => `${e.id} ${e.title}`.toLowerCase())
  );
  const extras = SUPPLEMENTAL_EXPERIENCES.filter((e) => {
    const key = e.title.toLowerCase();
    return ![...existingKeys].some((k) => k.includes("civic sentinel") || k.includes("sih26102") || k.includes(key));
  });
  if (extras.length === 0) return dbExperiences;
  return [...extras, ...dbExperiences].sort((a, b) => a.display_order - b.display_order);
}

export function getExperienceDetail(exp: Experience): ExperienceDetail | null {
  if (EXPERIENCE_DETAILS[exp.id]) return EXPERIENCE_DETAILS[exp.id];
  const norm = `${exp.id} ${exp.title} ${exp.organization}`.toLowerCase();
  if (norm.includes("civic sentinel") || norm.includes("sih26102") || norm.includes("smart india hackathon")) {
    return EXPERIENCE_DETAILS["smart-india-hackathon-2026-civic-sentinel"];
  }
  return null;
}
