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
  pitchDeckLabel?: string;
  reportPdfUrl?: string;
  reportPdfName?: string;
  reportPdfLabel?: string;
  coverImage?: string;
  hideCardCarousel?: boolean;
  photos: ExperiencePhoto[];
  metadata: { label: string; value: string }[];
  overviewTitle?: string;
  overview: string;
  problemTitle?: string;
  problemStatement: string;
  architectureTitle?: string;
  architectureStages: { step: string; title: string; detail: string }[];
  riskSignalsTitle?: string;
  riskSignals: { title: string; detail: string }[];
  portalsTitle?: string;
  portals: { name: string; purpose: string }[];
  techStackTitle?: string;
  techStack: { category: string; tools: string }[];
  impactTitle?: string;
  impactAndBenefits: string[];
  limitationsTitle?: string;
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

  "manipal-engineering-internship": {
    id: "manipal-engineering-internship",
    badge: "Engineering Internship • Manipal",
    eventLabel: "Python-to-Verilog FPGA Hardware Validation • Batch Reactor Control",
    dateLabel: "Manipal, Karnataka",
    locationLabel: "Manipal, Karnataka",
    subtitle:
      "End-to-end hardware validation of CNN, RNN, and LSTM batch reactor temperature prediction models using Q16.16 fixed-point arithmetic (× 2¹⁶) inside Xilinx Vivado Verilog simulations.",
    pitchDeckUrl: "/docs/Manipal-Internship-Hardware-Validation.pptx",
    pitchDeckName: "Manipal-Internship-Hardware-Validation.pptx",
    pitchDeckLabel: "Download Validation Deck (PPTX) ↓",
    reportPdfUrl: "/docs/Manipal-Internship-APC-Models.pptx",
    reportPdfName: "Manipal-Internship-APC-Models.pptx",
    reportPdfLabel: "Download APC Models Deck (PPTX) ↓",
    coverImage: "/images/experiences/manipal-internship-cover.webp",
    hideCardCarousel: true,
    photos: [
      {
        src: "/images/experiences/manipal-lstm-validation.webp",
        alt: "LSTM Hardware Validation plot comparing Actual Testing Tr (Excel) vs Verilog FPGA Predicted output",
        caption: "LSTM Verilog Hardware Validation (20% Test Set): RMSE 0.5444, MAE 0.4157, R² 0.9284 — closest alignment to actual reactor temperature.",
        objectPosition: "center",
      },
      {
        src: "/images/experiences/manipal-rnn-validation.webp",
        alt: "RNN Validation plot comparing Actual Tr (Excel) vs Verilog Hardware Output",
        caption: "RNN Verilog Hardware Validation (20% Test Set): RMSE 0.5479, MAE 0.4194, R² 0.9275.",
        objectPosition: "center",
      },
      {
        src: "/images/experiences/manipal-cnn-validation.webp",
        alt: "CNN Hardware Validation plot comparing True Actual Temperature vs FPGA Hardware Predicted output",
        caption: "CNN Verilog Hardware Validation (20% Test Set): RMSE 0.5503, MAE 0.4231, R² 0.9268.",
        objectPosition: "center",
      },
    ],
    metadata: [
      { label: "Location", value: "Manipal, Karnataka" },
      { label: "Dataset Split", value: "5,755 Train / 1,436 Test Samples" },
      { label: "Arithmetic Format", value: "32-bit Fixed-Point (Q16.16, × 65536)" },
      { label: "Target EDA Tool", value: "Xilinx Vivado (Verilog RTL Simulation)" },
      { label: "Best Hardware Model", value: "LSTM (R² = 0.9284, RMSE = 0.5444)" },
      { label: "Inputs (7 Variables)", value: "Tr(k−5..k−1), HC(k), FC(k) → Tr(k)" },
    ],
    overviewTitle: "Internship Summary",
    overview:
      "During this engineering internship in Manipal, I bridged Python-based neural process modeling (CNN, RNN, and LSTM) with synthesizable fixed-point Verilog hardware simulation for a batch reactor temperature-control system. Every model's extracted mathematical equation was quantized into 32-bit integers, streamed row-by-row into Vivado via $fscanf, and cross-validated against real testing Excel process data.",
    problemTitle: "Hardware Validation Objective",
    problemStatement:
      "Industrial batch reactors require accurate, low-latency temperature prediction without heavy floating-point hardware overhead. The goal was to convert trained Python CNN, RNN, and LSTM regression equations into high-speed Q16.16 fixed-point Verilog RTL (`math_model`) and prove mathematical equivalence against actual plant/test data.",
    architectureTitle: "5-Step Python-to-Verilog Hardware Validation Workflow",
    architectureStages: [
      {
        step: "01",
        title: "Fixed-Point Quantization (Q16.16)",
        detail: "Scaled decimal coefficients and inputs by 65,536 (2¹⁶) into 32-bit signed integers for high-speed FPGA integer arithmetic without floating-point units.",
      },
      {
        step: "02",
        title: "Data Stream Generation",
        detail: "Converted Excel process datasets (5,755 train / 1,436 test rows) into raw 7-variable sliding-window `.txt` streams (`Tr(k-5)..Tr(k-1)`, `HC(k)`, `FC(k)`) readable by Verilog `$fscanf`.",
      },
      {
        step: "03",
        title: "Vivado Verilog Hardware Simulation",
        detail: "Executed the fixed-point `math_model` equation row-by-row inside Xilinx Vivado simulation, exporting raw integer predictions to `.txt` files.",
      },
      {
        step: "04",
        title: "Precision Reconstruction",
        detail: "Read Verilog integer outputs back in Python and divided by 65,536 to reconstruct floating-point reactor temperature predictions (°C).",
      },
      {
        step: "05",
        title: "Visual & Metric Validation",
        detail: "Plotted reconstructed hardware traces directly over Actual Testing Tr values and computed RMSE, MAE, and R² to confirm near-identical alignment.",
      },
    ],
    riskSignalsTitle: "Extracted Mathematical Models (7-Input Tr Prediction)",
    riskSignals: [
      {
        title: "CNN Equation",
        detail: "Tr = −0.932895 + 0.201283·Tr(k−5) + 0.192499·Tr(k−4) + 0.194650·Tr(k−3) + 0.202794·Tr(k−2) + 0.224425·Tr(k−1) + 0.001986·HC(k) + 0.011926·FC(k)",
      },
      {
        title: "RNN Equation",
        detail: "T̂r = 2.058708 + 0.330772·Tr(k−5) + 0.230648·Tr(k−4) + 0.191194·Tr(k−3) + 0.131546·Tr(k−2) + 0.083238·Tr(k−1) − 0.002890·HC(k) + 0.005352·FC(k)",
      },
      {
        title: "LSTM Equation",
        detail: "T̂r = 0.586119 + 0.181366·Tr(k−5) + 0.229278·Tr(k−4) + 0.252592·Tr(k−3) + 0.222701·Tr(k−2) + 0.105624·Tr(k−1) − 0.001105·HC(k) + 0.003307·FC(k)",
      },
    ],
    portalsTitle: "Verilog Hardware Validation Metrics (20% Testing Set)",
    portals: [
      { name: "LSTM (Verilog)", purpose: "RMSE: 0.544399 • MAE: 0.415715 • R²: 0.928400 (best overall hardware fit)" },
      { name: "RNN (Verilog)", purpose: "RMSE: 0.547872 • MAE: 0.419365 • R²: 0.927484" },
      { name: "CNN (Verilog)", purpose: "RMSE: 0.550270 • MAE: 0.423071 • R²: 0.926848 (Software R²: 0.9302)" },
      { name: "Generated Data Streams", purpose: "Complete `cnn_verilog_*`, `rnn_verilog_*`, and `lstm_verilog_*` train/test input & output text vectors." },
    ],
    techStackTitle: "Tools, Languages & Workflow Stack",
    techStack: [
      { category: "Hardware / RTL", tools: "Verilog HDL, Xilinx Vivado, 32-bit Fixed-Point (Q16.16)" },
      { category: "AI / Process Modeling", tools: "CNN, RNN, LSTM, Adaptive Ensemble RL & Nonlinear MPC Concepts" },
      { category: "Software & Data", tools: "Python, Excel Datasets (Training_Data.xlsx, Testing_Data.xlsx), $fscanf I/O" },
      { category: "Process Variables", tools: "Reactor Temp Tr(k−5..k−1), Heater Current HC(k), Coolant Flowrate FC(k)" },
    ],
    impactTitle: "Key Takeaways & Engineering Outcomes",
    impactAndBenefits: [
      "Eliminated floating-point hardware complexity by deploying 32-bit Q16.16 fixed-point integer arithmetic in Verilog RTL.",
      "Achieved tight software-to-hardware parity across all three neural architectures (R² ≈ 0.927–0.928 on 1,436 unseen test rows).",
      "Validated LSTM as the highest-accuracy hardware model (lowest RMSE 0.5444 and MAE 0.4157).",
    ],
    limitationsTitle: "Literature Context & Future Scope",
    limitationsAndFuture: [
      "Grounded in 2025 research on Adaptive Ensemble Reinforcement Learning and RL-based Multivariate Nonlinear MPC for industrial processes.",
      "Next step: synthesize the validated `math_model` RTL onto a physical FPGA board with live RTD/SSR hardware-in-the-loop control.",
    ],
    references: [
      { label: "Hardware Validation Deck", detail: "5-step Python-Verilog workflow & CNN/RNN/LSTM plots (Hardware Validation Procedure.pptx)" },
      { label: "APC Models Deck", detail: "Extracted CNN, RNN, and LSTM mathematical equations & Python metrics (GAUTHAM SHETTIGAR-APC.pptx)" },
      { label: "Research Literature", detail: "Adaptive ensemble reinforcement learning for industrial process control (2025) & RL-based Multivariate Nonlinear MPC." },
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
  // Enrich the existing Manipal Engineering Internship row cleanly in-place
  // when its DB description/tags are still minimal or contain the earlier typo.
  const enrichedDb = dbExperiences.map((e) => {
    const key = `${e.title} ${e.organization}`.toLowerCase();
    const isManipal = key.includes("engineering internship") || key.includes("manipal");
    if (!isManipal) return e;
    const needsDescFix =
      !e.description ||
      e.description.length < 110 ||
      e.description.toLowerCase().includes("erfgineering");
    const needsTech = !e.technologies || e.technologies.length === 0;
    return {
      ...e,
      location: e.location || "Manipal, Karnataka",
      description: needsDescFix
        ? "Python-to-Verilog FPGA hardware validation of CNN, RNN, and LSTM batch reactor temperature prediction models using 32-bit Q16.16 fixed-point arithmetic in Xilinx Vivado (LSTM R² = 0.9284, RMSE = 0.5444 on 1,436 test rows)."
        : e.description,
      technologies: needsTech
        ? [
            "Verilog HDL",
            "Xilinx Vivado",
            "FPGA",
            "Python",
            "Fixed-Point (Q16.16)",
            "CNN / RNN / LSTM",
            "Control Systems",
          ]
        : e.technologies,
      image_url: "/images/experiences/manipal-internship-cover.webp",
    };
  });

  const existingKeys = new Set(
    enrichedDb.map((e) => `${e.id} ${e.title}`.toLowerCase())
  );
  const extras = SUPPLEMENTAL_EXPERIENCES.filter((e) => {
    const key = e.title.toLowerCase();
    return ![...existingKeys].some((k) => k.includes("civic sentinel") || k.includes("sih26102") || k.includes(key));
  });
  if (extras.length === 0) return enrichedDb;
  return [...extras, ...enrichedDb].sort((a, b) => a.display_order - b.display_order);
}

export function getExperienceDetail(exp: Experience): ExperienceDetail | null {
  if (EXPERIENCE_DETAILS[exp.id]) return EXPERIENCE_DETAILS[exp.id];
  const norm = `${exp.id} ${exp.title} ${exp.organization}`.toLowerCase();
  if (norm.includes("civic sentinel") || norm.includes("sih26102") || norm.includes("smart india hackathon")) {
    return EXPERIENCE_DETAILS["smart-india-hackathon-2026-civic-sentinel"];
  }
  if (norm.includes("engineering internship") || norm.includes("manipal")) {
    return EXPERIENCE_DETAILS["manipal-engineering-internship"];
  }
  return null;
}
