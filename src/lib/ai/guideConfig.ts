// Configuration and curated question pools for Guide AI Assistant

export interface GuideConfig {
  enabled: boolean;
  name: string;
  subtitle: string;
  welcomeMessage: string;
  defaultQuestions: string[];
  poolLabels: string[];
  shufflePools: string[][];
}

export const DEFAULT_GUIDE_CONFIG: GuideConfig = {
  enabled: true,
  name: "Guide",
  subtitle: "AI Portfolio Assistant",
  welcomeMessage:
    "Hi! I'm **Guide**, Shreyas's AI portfolio assistant. Ask me about any of his **11 engineering projects**, **SIH 2026**, **Manipal FPGA Internship**, VLSI/RTL skills, live demos, or ECE engineering concepts — I remember conversation context too!",
  defaultQuestions: [
    "Tell me about Shreyas.",
    "What is LocalSeva and how does it work?",
    "Explain the Factory Wireless Interference Manager results.",
    "What did he build in the Solar PV MPPT project?",
    "Tell me about Smart India Hackathon 2026 (Civic Sentinel).",
    "What are his strongest technical skills?",
  ],
  poolLabels: [
    "Featured",
    "VLSI & FPGA",
    "AI & Control",
    "Full-Stack & Embedded",
    "Recruiter Q&A",
    "Tech Concepts",
    "Deep Dives",
  ],
  shufflePools: [
    // Pool 0: Featured Highlights
    [
      "Tell me about Shreyas.",
      "What is LocalSeva and how does it work?",
      "Explain the Factory Wireless Interference Manager results.",
      "What did he build in the Solar PV MPPT project?",
      "Tell me about Smart India Hackathon 2026 (Civic Sentinel).",
      "What are his strongest technical skills?",
    ],
    // Pool 1: VLSI, FPGA & RTL
    [
      "What did he do during his Manipal FPGA Internship?",
      "How did he verify the FIFO Buffer in SystemVerilog?",
      "Explain the FPGA Digital Timer architecture.",
      "How does the Traffic Light Controller FSM work?",
      "What is his experience with Vivado and ModelSim?",
      "Which project best demonstrates his RTL skills?",
    ],
    // Pool 2: AI, ML & Control Systems
    [
      "How does Schedule-Aware ML beat reactive hopping?",
      "Compare CNN, RNN, and LSTM from his Manipal internship.",
      "Explain his Reactor Temperature Control project.",
      "What are the 6 AI risk signals in Civic Sentinel?",
      "How does Perturb & Observe MPPT track irradiance?",
      "How does FFT harmonic analysis work in MATLAB?",
    ],
    // Pool 3: Full-Stack & Embedded
    [
      "What tech stack and security rules power LocalSeva?",
      "Why does LocalSeva use Leaflet instead of Google Maps?",
      "Explain his Dual-Band Frequency-Selective circuit.",
      "What sensors does the Arduino Hospital Robot use?",
      "How does the Hospital Management System work?",
      "What did he build in the Tinkercad circuit project?",
    ],
    // Pool 4: Career & Recruiter Q&A
    [
      "Why should a company hire Shreyas?",
      "What engineering roles is he the best fit for?",
      "Is he stronger in hardware or software?",
      "What are his certifications and achievements?",
      "What is his educational background at NMAMIT?",
      "How can I contact Shreyas or view his resume?",
    ],
    // Pool 5: General ECE & Engineering Concepts
    [
      "What is First-Word Fall-Through (FWFT) in a FIFO?",
      "How does a Sallen-Key active filter work?",
      "Explain Q16.16 fixed-point arithmetic on FPGA.",
      "What is the difference between Moore and Mealy FSMs?",
      "Why do PID controllers need anti-windup?",
      "How does 7-segment display multiplexing work?",
    ],
    // Pool 6: Comparisons, Lists & Links
    [
      "List all 11 projects Shreyas has built.",
      "Compare LocalSeva and Factory Wireless Interference Manager.",
      "Show me all live demo websites.",
      "Where can I find his GitHub repositories?",
      "What do testimonials say about Shreyas?",
      "What are his long-term career goals?",
    ],
  ],
};
