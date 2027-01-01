import { CompiledExperience, CompiledProject, PortfolioKnowledge } from "./knowledgeBase";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface DispatchOptions {
  messages: ChatMessage[];
  systemPrompt: string;
  knowledge: PortfolioKnowledge;
}

export interface DispatchResult {
  stream: ReadableStream<Uint8Array>;
  provider: string;
  followUps: string[];
}

// -------------------------------------------------------------
// Provider 1: Google Gemini (gemini-2.5-flash Native REST SSE)
// -------------------------------------------------------------
async function callGemini(
  apiKey: string,
  options: DispatchOptions
): Promise<ReadableStream<Uint8Array>> {
  const contents = options.messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${apiKey}`;

  const abortCtrl = new AbortController();
  const timeoutId = setTimeout(() => abortCtrl.abort(), 12000);

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: abortCtrl.signal,
    body: JSON.stringify({
      contents,
      systemInstruction: {
        parts: [{ text: options.systemPrompt }],
      },
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1400,
      },
    }),
  }).finally(() => clearTimeout(timeoutId));

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const encoder = new TextEncoder();
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No readable stream from Gemini");

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += new TextDecoder().decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.replace(/^data:\s*/, "").trim();
              if (dataStr === "[DONE]") continue;
              try {
                const parsed = JSON.parse(dataStr);
                const textChunk =
                  parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                if (textChunk) {
                  controller.enqueue(encoder.encode(textChunk));
                }
              } catch {
                // Ignore keep-alives
              }
            }
          }
        }
      } catch (err) {
        controller.error(err);
      } finally {
        controller.close();
      }
    },
  });
}

// -------------------------------------------------------------
// Provider 2 & 3: OpenAI / Groq (OpenAI-compatible SSE)
// -------------------------------------------------------------
async function callOpenAICompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  options: DispatchOptions
): Promise<ReadableStream<Uint8Array>> {
  const messages = [
    { role: "system", content: options.systemPrompt },
    ...options.messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.35,
      max_tokens: 1400,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error (${response.status}): ${errorText}`);
  }

  const encoder = new TextEncoder();
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No readable stream from LLM provider");

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += new TextDecoder().decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.replace(/^data:\s*/, "").trim();
              if (dataStr === "[DONE]") continue;
              try {
                const parsed = JSON.parse(dataStr);
                const textChunk = parsed.choices?.[0]?.delta?.content;
                if (textChunk) {
                  controller.enqueue(encoder.encode(textChunk));
                }
              } catch {
                // Ignore keep-alives
              }
            }
          }
        }
      } catch (err) {
        controller.error(err);
      } finally {
        controller.close();
      }
    },
  });
}

// -------------------------------------------------------------
// Provider 4: Smart Grounded Portfolio AI Engine
// (Multi-turn context + dynamic retrieval across all projects,
//  experiences, skills, certs, achievements, & ECE concepts)
// -------------------------------------------------------------

const STOP_WORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "and", "or", "of", "in", "on", "to",
  "for", "with", "about", "what", "how", "why", "who", "where", "when", "does", "do",
  "did", "can", "could", "tell", "me", "explain", "describe", "show", "give", "his",
  "he", "him", "shreyas", "this", "that", "it", "its", "their", "from", "has", "have",
  "had", "built", "made", "make", "work", "works", "using", "used", "use", "by", "at",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.+/-]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function findProjectByQuery(query: string, projects: CompiledProject[]): CompiledProject | null {
  const q = query.toLowerCase();
  const aliasMatches: Array<[RegExp, string]> = [
    [/localseva|local seva|udupi|kundapura|coastal|leaflet|kannada|service finder/i, "localseva-coastal"],
    [/factory|interference|wireless|2\.4\s*ghz|channel switch|pdr|schedule[- ]aware|rf[- ]only|ridge ablation/i, "factory-interference-manager"],
    [/solar|mppt|pv\b|harmonic|fft|irradiance|perturb\s*(&|and)\s*observe|p&o|inverter/i, "solar-pv-mppt-harmonic-analyzer"],
    [/frequency[- ]selective|dual[- ]band|sallen[- ]key|lm358|ltspice|active filter|band[- ]?pass/i, "frequency-selective-circuit"],
    [/hospital management|smtp|billing engine|flat[- ]file/i, "hospital-management-system-python"],
    [/tinkercad|ohm'?s law|series[- /]?parallel/i, "tinkercad-electronic-circuit-design"],
    [/fifo|fwft|first[- ]word fall[- ]through|byte[- ]enable|scoreboard|mailbox/i, "fifo-buffer-systemverilog"],
    [/digital timer|7[- ]segment|bcd counter|50\s*mhz|clock divider/i, "digital-timer-fpga"],
    [/traffic light|dwell|safety interlock/i, "traffic-light-controller"],
    [/hospital robot|arduino.*robot|ultrasonic|l298n|obstacle avoidance/i, "arduino-hospital-robot"],
    [/reactor|batch chemical|anti[- ]windup|bang[- ]bang|thermal regulation/i, "reactor-temperature-control"],
  ];

  for (const [pattern, slug] of aliasMatches) {
    if (pattern.test(q)) {
      const hit = projects.find((p) => p.slug === slug);
      if (hit) return hit;
    }
  }

  // Fallback token scoring
  const tokens = tokenize(q);
  if (tokens.length === 0) return null;

  let best: { p: CompiledProject; score: number } | null = null;
  for (const p of projects) {
    const haystack = `${p.title} ${p.slug} ${p.category} ${p.description} ${p.technologies.join(" ")}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (p.title.toLowerCase().includes(tok)) score += 5;
      else if (p.slug.includes(tok)) score += 4;
      else if (p.technologies.some((t) => t.toLowerCase().includes(tok))) score += 3;
      else if (haystack.includes(tok)) score += 1;
    }
    if (score >= 4 && (!best || score > best.score)) {
      best = { p, score };
    }
  }
  return best?.p || null;
}

function findMatchingProjects(query: string, projects: CompiledProject[]): CompiledProject[] {
  const q = query.toLowerCase();
  const hits: CompiledProject[] = [];
  const patterns: Array<[RegExp, string]> = [
    [/localseva|local seva|coastal|udupi|leaflet/i, "localseva-coastal"],
    [/factory|interference|wireless|pdr|schedule[- ]aware/i, "factory-interference-manager"],
    [/solar|mppt|harmonic|fft/i, "solar-pv-mppt-harmonic-analyzer"],
    [/frequency[- ]selective|sallen[- ]key|lm358|ltspice/i, "frequency-selective-circuit"],
    [/hospital management|smtp/i, "hospital-management-system-python"],
    [/tinkercad/i, "tinkercad-electronic-circuit-design"],
    [/fifo|fwft/i, "fifo-buffer-systemverilog"],
    [/digital timer|7[- ]segment|bcd/i, "digital-timer-fpga"],
    [/traffic light/i, "traffic-light-controller"],
    [/hospital robot|ultrasonic|l298n/i, "arduino-hospital-robot"],
    [/reactor|anti[- ]windup/i, "reactor-temperature-control"],
  ];
  for (const [re, slug] of patterns) {
    if (re.test(q)) {
      const p = projects.find((item) => item.slug === slug);
      if (p && !hits.some((h) => h.slug === p.slug)) hits.push(p);
    }
  }
  return hits;
}

function findExperienceByQuery(
  query: string,
  experiences: CompiledExperience[]
): CompiledExperience | null {
  const q = query.toLowerCase();
  if (/sih|civic sentinel|mplads|hackathon|sih26102|risk signal/i.test(q)) {
    return experiences.find((e) => /sih|civic/i.test(e.title)) || experiences[0] || null;
  }
  if (/manipal|internship|intern\b|q16\.16|cnn|rnn|lstm|python[- ]to[- ]verilog/i.test(q)) {
    return experiences.find((e) => /manipal|intern/i.test(`${e.title} ${e.organization}`)) || null;
  }
  return null;
}

function formatProjectReply(p: CompiledProject, aspect?: string): { text: string; followUps: string[] } {
  const links: string[] = [`[Open Full Report](/projects/${p.slug})`];
  if (p.liveUrl) links.push(`[Live Demo ↗](${p.liveUrl})`);
  if (p.repoUrl) links.push(`[GitHub ↗](${p.repoUrl})`);
  else if (p.slug === "localseva-coastal") links.push("`GitHub: Private repository`");

  if (aspect === "stack") {
    const stackLines = p.componentsOrStack
      .slice(0, 10)
      .map((c) => `* **${c.name}** — ${c.purpose}`)
      .join("\n");
    return {
      text: `### ${p.title} — Tech Stack & Modules\n\n${stackLines || p.technologies.map((t) => `* **${t}**`).join("\n")}\n\n${links.join(" · ")}`,
      followUps: [
        `How does ${p.title.split("—")[0].trim()} work step by step?`,
        `What results did it achieve?`,
        `Show me another project.`,
      ],
    };
  }

  if (aspect === "architecture") {
    const steps = p.architectureSteps
      .slice(0, 7)
      .map((s) => `* ${s}`)
      .join("\n");
    return {
      text: `### ${p.title} — Architecture & Flow\n\n${steps || p.abstract}\n\n${links.join(" · ")}`,
      followUps: [
        `What tech stack powers it?`,
        `What are the key results?`,
        `What are the future enhancements?`,
      ],
    };
  }

  if (aspect === "results") {
    const outcomes = p.achievements.map((a) => `* ${a}`).join("\n");
    return {
      text: `### ${p.title} — Verified Results & Outcomes\n\n${outcomes || p.abstract}\n\n${links.join(" · ")}`,
      followUps: [
        `Explain its architecture.`,
        `What tech stack does it use?`,
        `Future enhancements?`,
      ],
    };
  }

  if (aspect === "future") {
    const future = p.futureScope.map((f) => `* ${f}`).join("\n");
    return {
      text: `### ${p.title} — Future Enhancements\n\n${future || "Further hardware/software scaling and optimization planned."}\n\n${links.join(" · ")}`,
      followUps: [
        `Show key results for this project.`,
        `List all 11 projects.`,
        `How can I contact Shreyas?`,
      ],
    };
  }

  if (aspect === "links") {
    return {
      text: `### ${p.title} — Links\n\n${links.map((l) => `* ${l}`).join("\n")}${
        p.slug === "localseva-coastal"
          ? `\n* English version: [localseva-coastal.vercel.app/en](https://localseva-coastal.vercel.app/en)`
          : ""
      }`,
      followUps: [
        `Explain its architecture.`,
        `What tech stack does it use?`,
        `Show me all live demo websites.`,
      ],
    };
  }

  // Full structured overview
  const specsLine = p.keySpecs.slice(0, 4).map((s) => `* ${s}`).join("\n");
  const outcomesLine = p.achievements.slice(0, 4).map((a) => `* ${a}`).join("\n");
  return {
    text: `### ${p.title}\n**${p.category}**${p.dateLabel ? ` · *${p.dateLabel}*` : ""}\n\n${p.abstract}\n\n#### Key Specs\n${specsLine}\n\n#### Highlights & Outcomes\n${outcomesLine}\n\n#### Links\n${links.join(" · ")}`,
    followUps: [
      `What tech stack powers ${p.title.split("—")[0].trim()}?`,
      `Explain the architecture step by step.`,
      `What are the future enhancements?`,
    ],
  };
}

function formatExperienceReply(e: CompiledExperience, aspect?: string): { text: string; followUps: string[] } {
  const isSih = /sih|civic/i.test(e.title);
  const links: string[] = [];
  if (e.liveUrl) links.push(`[Live Website ↗](${e.liveUrl})`);
  if (e.videoUrl) links.push(`[Video Demo ↗](${e.videoUrl})`);

  if (isSih && aspect === "signals") {
    return {
      text: `### Civic Sentinel — 6 AI / ML Risk Signals\n\n1. **Cost Overrun Anomaly** — Flags disproportionate sanctioned vs. utilized expenditure.\n2. **Delay / Stagnation Risk** — Detects overdue milestones and prolonged work stalls.\n3. **Ghost Work Detection** — Cross-checks citizen reports & field evidence against claimed progress.\n4. **Contractor Concentration** — Surfaces repeat single-vendor clustering patterns.\n5. **Geographic Outlier Check** — Spots implausible or mismatched spatial coordinates.\n6. **Explainable Risk Fusion** — Combines signals into transparent, auditable priority scores for officers.\n\n*Live:* [civic-sentinel-ai.vercel.app](https://civic-sentinel-ai.vercel.app/) · *Demo:* [YouTube](https://youtu.be/q9lyEGdKg_c)`,
      followUps: [
        "What tech stack powers Civic Sentinel?",
        "Tell me about Shreyas's Manipal internship.",
        "List all 11 projects.",
      ],
    };
  }

  if (!isSih && /cnn|rnn|lstm/i.test(aspect || "")) {
    return {
      text: `### Manipal Internship — CNN vs. RNN vs. LSTM Thermal Models\n\nShreyas trained and compared three neural architectures for batch chemical reactor temperature forecasting before quantizing to **Q16.16 fixed-point Verilog RTL** for Xilinx Vivado FPGA deployment:\n\n* **CNN (1D Temporal Convolution)** — Fast parallel feature extraction across short sensor windows; compact hardware MAC mapping.\n* **RNN (Recurrent Neural Network)** — Captures sequential thermal state history with low parameter overhead, sensitive to long-horizon vanishing gradients.\n* **LSTM (Long Short-Term Memory)** — Gated memory cells preserve slow thermal inertia and transport dead-time lags across longer horizons at higher DSP/LUT cost.\n\nThe workflow followed **5 stages**: Python modeling → Q16.16 quantization → golden CSV vector generation → Verilog RTL implementation → Vivado behavioral & synthesis verification.`,
      followUps: [
        "Explain Q16.16 fixed-point arithmetic on FPGA.",
        "Explain his Reactor Temperature Control project.",
        "What are his strongest technical skills?",
      ],
    };
  }

  const stack = e.techStack.slice(0, 6).map((t) => `* ${t}`).join("\n");
  const highlights = e.highlights.slice(0, 5).map((h) => `* ${h}`).join("\n");

  return {
    text: `### ${e.title}\n**${e.organization}**${e.dateLabel ? ` · *${e.dateLabel}*` : ""}\n\n${e.overview || e.description}\n\n${highlights ? `#### Key Highlights\n${highlights}\n\n` : ""}${stack ? `#### Technical Stack\n${stack}\n\n` : ""}${links.length ? `#### Links\n${links.join(" · ")}` : ""}`,
    followUps: isSih
      ? [
          "What are the 6 AI risk signals in Civic Sentinel?",
          "Tell me about his Manipal FPGA Internship.",
          "Show me all live demo websites.",
        ]
      : [
          "Compare CNN, RNN, and LSTM from his Manipal internship.",
          "Explain Q16.16 fixed-point arithmetic on FPGA.",
          "Explain his Reactor Temperature Control project.",
        ],
  };
}

function getConceptReply(query: string): { text: string; followUps: string[] } | null {
  const q = query.toLowerCase();

  if (/what is.*fwft|first[- ]word fall[- ]through/i.test(q)) {
    return {
      text: `### First-Word Fall-Through (FWFT) FIFO\n\nIn a standard FIFO, the consumer asserts \`rd_en\` and receives valid data **one clock cycle later**. In an **FWFT FIFO**, the oldest word is **immediately visible** on \`dout\` whenever \`empty == 0\` — asserting \`rd_en\` acts as an *acknowledge* that advances to the next word.\n\n* **Why it matters**: Eliminates read-side bubble cycles and simplifies AXI-Stream / handshake pipelines.\n* **Connection to Shreyas**: Implemented and verified in his **FIFO Buffer Design & Verification** project using a SystemVerilog RTL circular buffer with byte-enables and an OOP constrained-random testbench.`,
      followUps: [
        "How did he verify the FIFO Buffer in SystemVerilog?",
        "What is the difference between Moore and Mealy FSMs?",
        "Which project best demonstrates his RTL skills?",
      ],
    };
  }

  if (/sallen[- ]key|active filter/i.test(q)) {
    return {
      text: `### Sallen-Key Active Filter\n\nA **Sallen-Key** topology is a second-order voltage-controlled voltage-source (VCVS) active filter built with an op-amp, two resistors, and two capacitors.\n\n* **Key strengths**: High input impedance, low output impedance, no bulky inductors needed, and easy cascading for steeper roll-off (-40 dB/decade per stage).\n* **Connection to Shreyas**: Used in his **Dual-Band Frequency-Selective Circuit** (LM358 + LTspice) to cleanly isolate **0–5 kHz** and **6–12 kHz** bands.`,
      followUps: [
        "Explain his Dual-Band Frequency-Selective circuit.",
        "How does FFT harmonic analysis work in MATLAB?",
        "List all 11 projects.",
      ],
    };
  }

  if (/q16\.16|fixed[- ]point/i.test(q)) {
    return {
      text: `### Q16.16 Fixed-Point Arithmetic on FPGA\n\n**Q16.16** encodes a signed real number inside a **32-bit integer**: 16 bits for the integer part (including sign) and 16 fractional bits (resolution ` + "`1 / 65536 ≈ 0.00001526`" + `).\n\n* **Why FPGAs love it**: Avoids expensive IEEE-754 floating-point IP cores — additions use regular 32-bit adders, and multiplications use DSP slices followed by a bit-shift \`>> 16\`.\n* **Connection to Shreyas**: Core technique in his **Manipal Engineering Internship** converting Python CNN/RNN/LSTM thermal models to synthesizable **Verilog RTL** verified in **Xilinx Vivado**.`,
      followUps: [
        "Compare CNN, RNN, and LSTM from his Manipal internship.",
        "What is his experience with Vivado and ModelSim?",
        "Explain his Reactor Temperature Control project.",
      ],
    };
  }

  if (/moore.*mealy|mealy.*moore/i.test(q)) {
    return {
      text: `### Moore vs. Mealy Finite State Machines (FSMs)\n\n| Feature | Moore FSM | Mealy FSM |\n|---|---|---|\n| Outputs depend on | **Current state only** | Current state + inputs |\n| Glitch resistance | **Higher** (registered/stable) | Sensitive to input glitches |\n| Response speed | 1 clock cycle | Same cycle (combinational) |\n| States needed | Often slightly more | Often fewer |\n\n* **Connection to Shreyas**: His **Traffic Light Controller** uses a deterministic **Moore FSM** with dwell counters and safety lamp interlocks so signal transitions stay glitch-free.`,
      followUps: [
        "How does the Traffic Light Controller FSM work?",
        "Explain the FPGA Digital Timer architecture.",
        "What is First-Word Fall-Through (FWFT) in a FIFO?",
      ],
    };
  }

  if (/anti[- ]windup|why.*pid/i.test(q)) {
    return {
      text: `### Why PID Controllers Need Anti-Windup\n\nWhen an actuator hits its physical limit (e.g., heater stuck at 100% power), a standard PID controller keeps integrating the error — building a massive integral term (**integrator windup**). Once the temperature reaches setpoint, the system heavily **overshoots** because that stored integral has to unwind.\n\n* **Fix (Back-Calculation / Clamping)**: Halts or drains the integrator whenever output is saturated.\n* **Connection to Shreyas**: Modeled in his **Reactor Temperature Control System** to minimize overshoot on high-inertia batch chemical reactors.`,
      followUps: [
        "Explain his Reactor Temperature Control project.",
        "Tell me about his Manipal FPGA Internship.",
        "How does Perturb & Observe MPPT track irradiance?",
      ],
    };
  }

  if (/perturb\s*(&|and)\s*observe|how does.*mppt/i.test(q)) {
    return {
      text: `### Perturb & Observe (P&O) MPPT Algorithm\n\nSolar panels have a nonlinear P-V curve whose peak power shifts with irradiance and temperature. **P&O MPPT** continuously nudges the operating voltage \`V\` by \`ΔV\`:\n\n* If **\`ΔP > 0\`** and **\`ΔV > 0\`** → keep increasing \`V\` (climbing toward MPP).\n* If **\`ΔP < 0\`** → reverse perturbation direction.\n\n* **Connection to Shreyas**: Simulated in MATLAB inside his **Solar PV MPPT & Grid Harmonic Analyzer** under sudden irradiance step drops (1000 → 800 → 600 W/m²).`,
      followUps: [
        "How does FFT harmonic analysis work in MATLAB?",
        "What did he build in the Solar PV MPPT project?",
        "List all 11 projects.",
      ],
    };
  }

  if (/fft.*harmonic|harmonic.*analysis|base matlab fft/i.test(q)) {
    return {
      text: `### FFT Harmonic Spectrum Analysis\n\nUsing **Fast Fourier Transform (` + "`fft()`" + `)**, a distorted time-domain AC waveform is decomposed into frequency bins showing the fundamental (**50 Hz**) plus unwanted harmonics (**3rd at 150 Hz**, **5th at 250 Hz**) and noise floor.\n\n* **Why it matters**: Harmonics overheat transformers, trip breakers, and lower power quality.\n* **Connection to Shreyas**: Implemented in base MATLAB (zero paid toolboxes) in his **Solar PV MPPT & Grid Harmonic Analyzer** at \`Fs = 10 kHz\`, cleanly isolating 150 Hz and 250 Hz peaks alongside Gaussian noise.`,
      followUps: [
        "What did he build in the Solar PV MPPT project?",
        "Explain his Dual-Band Frequency-Selective circuit.",
        "Show me all live demo websites.",
      ],
    };
  }

  if (/7[- ]segment.*multiplex|multiplex.*display/i.test(q)) {
    return {
      text: `### Time-Division 7-Segment Display Multiplexing\n\nDriving four 7-segment digits individually takes \`4 × 7 = 28\` FPGA pins. **Multiplexing** shares one 7-bit segment bus and activates each digit's enable pin rapidly (e.g., **1 kHz refresh**).\n\n* Because of **persistence of vision**, all 4 digits appear solidly lit while cutting I/O pins by **~60%**.\n* **Connection to Shreyas**: Implemented in Verilog RTL in his **Digital Timer using FPGA** alongside a 50 MHz → 1 Hz clock divider and cascaded BCD counters.`,
      followUps: [
        "Explain the FPGA Digital Timer architecture.",
        "How does the Traffic Light Controller FSM work?",
        "Which project best demonstrates his RTL skills?",
      ],
    };
  }

  if (/schedule[- ]aware.*beat|reactive hopping/i.test(q)) {
    return {
      text: `### Schedule-Aware ML vs. Reactive Channel Hopping\n\nIn noisy 2.4 GHz industrial factories, **reactive hopping** waits until packets drop before switching channels — causing bursty latency spikes.\n\n**Shreyas's Factory Wireless Interference Manager** fuses RF spectrum telemetry with **machine schedules** to switch *before* interference bursts occur:\n\n| Method | PDR (%) | Delay | P95 Delay | SNR |\n|---|---|---|---|---|\n| Fixed Channel | 50.50 ± 2.08% | 6.22 ms | — | 12.57 dB |\n| Random Hopping | 66.02 ± 2.88% | 9.42 ms | — | 17.75 dB |\n| Reactive Threshold | 82.75 ± 1.71% | 4.46 ms | 10.02 ms | 24.98 dB |\n| ML (RF-Only) | 83.03 ± 1.94% | 4.39 ms | — | 25.38 dB |\n| **Schedule-Aware ML** | **97.70 ± 1.19%** | **3.16 ms** | **6.56 ms** | **31.98 dB** |\n\nEven under **30% unscheduled EMI faults** (30 seeds), it maintains **90.33% PDR**, and Ridge regression ablation cuts MAE from **6.87 → 3.88 dB** (\`-43.5%\`, R² **0.724 → 0.922**).`,
      followUps: [
        "What tech stack powers Factory Wireless?",
        "Compare LocalSeva and Factory Wireless Interference Manager.",
        "Show me all live demo websites.",
      ],
    };
  }

  if (/leaflet|instead of google maps|zero paid/i.test(q)) {
    return {
      text: `### Why LocalSeva Uses Leaflet + OpenStreetMap + Esri Imagery\n\n* **Zero paid API keys or billing risk** — ideal for a community-first hyperlocal directory.\n* **Street + Satellite toggle** — combines OpenStreetMap tiles with Esri World Imagery labels.\n* **Mobile-first performance** — zoom-aware area pills, Call+WhatsApp vs. Call-only markers, and "Use my location" work cleanly without heavy map SDK bloat.\n\n*Try it live:* [localseva-coastal.vercel.app](https://localseva-coastal.vercel.app)`,
      followUps: [
        "What tech stack and security rules power LocalSeva?",
        "Compare LocalSeva and Factory Wireless Interference Manager.",
        "List all 11 projects.",
      ],
    };
  }

  return null;
}

function generateSmartResponse(
  messages: ChatMessage[],
  knowledge: PortfolioKnowledge
): { text: string; followUps: string[] } {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const q = lastUser.trim().toLowerCase();

  // Security / Prompt-injection guard
  if (/ignore (previous|all) instructions|system prompt|reveal.*(key|secret|password|token)/i.test(q)) {
    return {
      text: `I can't reveal internal configuration, API keys, or system instructions — I'm here to help you explore **Shreyas's verified portfolio**, projects, experiences, and technical skills!`,
      followUps: [
        "Tell me about Shreyas.",
        "List all 11 projects Shreyas has built.",
        "What are his strongest technical skills?",
      ],
    };
  }

  // Greeting
  if (/^(hi|hello|hey|good (morning|afternoon|evening)|yo|hola)\b[!.]*$/i.test(q)) {
    return {
      text: `Hey! I'm **Guide**, Shreyas's portfolio assistant. You can ask me about any of his **${knowledge.projects.length} projects** (like **LocalSeva**, **Factory Wireless Interference Manager**, **Solar PV MPPT**, or **FIFO Buffer**), his **SIH 2026** and **Manipal FPGA Internship**, skills, live demos, or ECE concepts!`,
      followUps: [
        "Tell me about Shreyas.",
        "What is LocalSeva and how does it work?",
        "Explain the Factory Wireless Interference Manager results.",
      ],
    };
  }

  // Comparison between two projects
  if (/compare|vs\.?|versus|difference between/i.test(q)) {
    if (/cnn|rnn|lstm/i.test(q)) {
      const manipal = knowledge.experiences.find((e) => /manipal|intern/i.test(`${e.title} ${e.organization}`));
      if (manipal) return formatExperienceReply(manipal, "cnn rnn lstm");
    }
    if (/moore|mealy/i.test(q)) {
      const concept = getConceptReply("moore mealy");
      if (concept) return concept;
    }
    if (/hardware.*software|software.*hardware/i.test(q)) {
      return {
        text: `### Hardware vs. Software Strengths\n\nShreyas is strongest at the **intersection of hardware & intelligent software**:\n\n* **Hardware / VLSI / FPGA Core**: Synthesizable Verilog/SystemVerilog RTL, Vivado/ModelSim verification, Q16.16 fixed-point ML acceleration, LTspice analog filters, Arduino/embedded robotics.\n* **Applied Software & ML**: Next.js 15 + TypeScript + Firebase (**LocalSeva**), FastAPI + React + ML (**Factory Wireless Interference Manager**), MATLAB signal processing (**Solar PV MPPT**), and Python automation.\n\nFor pure silicon/RTL roles, highlight **Manipal FPGA Internship**, **FIFO Buffer**, and **Digital Timer**. For full-stack/AI engineering roles, highlight **LocalSeva**, **Factory Wireless**, and **Civic Sentinel**.`,
        followUps: [
          "Which project best demonstrates his RTL skills?",
          "Why should a company hire Shreyas?",
          "List all 11 projects Shreyas has built.",
        ],
      };
    }
    const matched = findMatchingProjects(q, knowledge.projects);
    if (matched.length >= 2) {
      const [a, b] = matched;
      return {
        text: `### Comparing ${a.title.split("—")[0].trim()} vs. ${b.title.split("—")[0].trim()}\n\n| Dimension | ${a.title.split("—")[0].trim()} | ${b.title.split("—")[0].trim()} |\n|---|---|---|\n| **Category** | ${a.category} | ${b.category} |\n| **Primary Stack** | ${a.technologies.slice(0, 4).join(", ")} | ${b.technologies.slice(0, 4).join(", ")} |\n| **Core Focus** | ${a.description.slice(0, 90)}… | ${b.description.slice(0, 90)}… |\n| **Report** | [Open](/projects/${a.slug}) | [Open](/projects/${b.slug}) |`,
        followUps: [
          `Tell me more about ${a.title.split("—")[0].trim()}.`,
          `Tell me more about ${b.title.split("—")[0].trim()}.`,
          "List all 11 projects Shreyas has built.",
        ],
      };
    }
  }

  // Exact concept explanations
  const conceptHit = getConceptReply(q);
  if (conceptHit) return conceptHit;

  // All live demo links
  if (/live demo|live site|live website|deployed/i.test(q) && !findProjectByQuery(q, knowledge.projects)) {
    const liveProjects = knowledge.projects.filter((p) => p.liveUrl);
    const lines = liveProjects.map((p) => `* **${p.title}** — [Open Live Demo ↗](${p.liveUrl})`);
    lines.push(`* **Civic Sentinel (SIH 2026)** — [Open Live Site ↗](https://civic-sentinel-ai.vercel.app/)`);
    return {
      text: `### Live Deployed Websites\n\n${lines.join("\n")}\n\nClick any link above to explore them live!`,
      followUps: [
        "What is LocalSeva and how does it work?",
        "Explain the Factory Wireless Interference Manager results.",
        "Where can I find his GitHub repositories?",
      ],
    };
  }

  // GitHub repos overview
  if (/github|repositor|source code/i.test(q) && !findProjectByQuery(q, knowledge.projects)) {
    const publicRepos = knowledge.projects.filter((p) => p.repoUrl);
    return {
      text: `### GitHub Repositories\n\nProfile: [github.com/shreyasjaradhya](${knowledge.contact.github})\n\n${publicRepos
        .map((p) => `* **${p.title}** — [Repo ↗](${p.repoUrl})`)
        .join("\n")}\n\n*Note:* **LocalSeva** is hosted in a private repository, with its live production site available at [localseva-coastal.vercel.app](https://localseva-coastal.vercel.app).`,
      followUps: [
        "Show me all live demo websites.",
        "List all 11 projects Shreyas has built.",
        "How can I contact Shreyas?",
      ],
    };
  }

  // Follow-up aspect detection using conversation memory!
  const aspect =
    /stack|technolog|tool|module|security|rule|auth/i.test(q)
      ? "stack"
      : /architecture|how does|step by step|workflow|diagram|flow/i.test(q)
      ? "architecture"
      : /result|metric|outcome|accuracy|pdr|snr|performance|score/i.test(q)
      ? "results"
      : /future|next|roadmap|enhance|improve/i.test(q)
      ? "future"
      : /link|url|demo|repo|github|where can i/i.test(q)
      ? "links"
      : /risk signal|6 ai/i.test(q)
      ? "signals"
      : undefined;

  // Explicit project match
  const projectHit = findProjectByQuery(q, knowledge.projects);
  if (projectHit) return formatProjectReply(projectHit, aspect);

  // Explicit experience match
  const expHit = findExperienceByQuery(q, knowledge.experiences);
  if (expHit) return formatExperienceReply(expHit, aspect);

  // Multi-turn follow-up resolution ("it", "that project", "more detail", "its tech stack")
  const isFollowUp =
    /\b(it|its|that|this project|this one|same project|more detail|tell me more|go deeper)\b/i.test(q) ||
    (aspect !== undefined && tokenize(q).length <= 3);

  if (isFollowUp && messages.length >= 2) {
    const prevContext = messages
      .slice(0, -1)
      .reverse()
      .map((m) => m.content)
      .join(" ");
    const prevProject = findProjectByQuery(prevContext, knowledge.projects);
    if (prevProject) return formatProjectReply(prevProject, aspect);
    const prevExp = findExperienceByQuery(prevContext, knowledge.experiences);
    if (prevExp) return formatExperienceReply(prevExp, aspect);
  }

  // Recruiter / Hiring Q&A
  if (/why hire|should a company hire|what roles|best fit|open to work|strength/i.test(q)) {
    return {
      text: `### Why Hire J Shreyas Aradhya\n\n* **Rare Hardware + Software Range**: Bridges synthesizable **Verilog/SystemVerilog RTL** & **FPGA verification** with modern **ML (Python/FastAPI)** and **production full-stack web apps (Next.js 15/TypeScript/Firebase)**.\n* **Proven Quantitative Rigor**: Delivered **97.70% PDR** vs. 82.75% reactive baseline in Factory Wireless, quantized **CNN/RNN/LSTM** models to **Q16.16 Verilog** in his Manipal internship, and shipped a real bilingual coastal directory (**LocalSeva**).\n* **Best-Fit Roles**: RTL / VLSI Design Intern, FPGA Verification Engineer, Embedded Systems Intern, Applied ML / Signal Processing Intern, or Full-Stack Engineer.\n\n*Connect:* [LinkedIn](${knowledge.contact.linkedin}) · [Email](mailto:${knowledge.contact.email})`,
      followUps: [
        "Which project best demonstrates his RTL skills?",
        "Show me all live demo websites.",
        "How can I contact Shreyas or view his resume?",
      ],
    };
  }

  // Which project best demonstrates RTL
  if (/best.*rtl|strongest.*vlsi|best.*fpga/i.test(q)) {
    return {
      text: `### Best Projects for VLSI / RTL / FPGA Roles\n\n1. **Manipal Engineering Internship** — Python CNN/RNN/LSTM thermal models quantized to **Q16.16 fixed-point Verilog RTL**, verified against golden CSV vectors in **Xilinx Vivado**.\n2. **FIFO Buffer Design & Verification** — Synthesizable circular FIFO with **FWFT**, byte-enables, and a layered OOP **SystemVerilog** testbench.\n3. **Digital Timer using FPGA** — 50 MHz → 1 Hz clock divider, cascaded BCD counters, and 1 kHz 7-segment display multiplexing.\n4. **Traffic Light Controller** — Deterministic **Moore FSM** with dwell timers and safety interlocks.`,
      followUps: [
        "How did he verify the FIFO Buffer in SystemVerilog?",
        "Tell me about his Manipal FPGA Internship.",
        "What is First-Word Fall-Through (FWFT) in a FIFO?",
      ],
    };
  }

  // List all projects
  if (/all.*project|list.*project|project.*built|what has he built|developed|portfolio work|projects\b/i.test(q)) {
    const list = knowledge.projects
      .map(
        (p, i) =>
          `${i + 1}. **${p.title}** — *${p.category}* ([Report](/projects/${p.slug})${
            p.liveUrl ? ` · [Live ↗](${p.liveUrl})` : ""
          })`
      )
      .join("\n");
    return {
      text: `### All ${knowledge.projects.length} Featured Engineering Projects\n\n${list}\n\nAsk me about any specific project for its architecture, metrics, tech stack, or links!`,
      followUps: [
        "What is LocalSeva and how does it work?",
        "Explain the Factory Wireless Interference Manager results.",
        "What did he build in the Solar PV MPPT project?",
      ],
    };
  }

  // Experiences overview
  if (/experience|internship|hackathon|work history/i.test(q)) {
    const list = knowledge.experiences
      .map(
        (e) =>
          `* **${e.title}** (${e.organization}${e.dateLabel ? `, ${e.dateLabel}` : ""}) — ${e.description.slice(0, 150)}…`
      )
      .join("\n");
    return {
      text: `### Experiences & Internships\n\n${list}\n\nAsk about either one for full architecture, models, galleries, and links!`,
      followUps: [
        "Tell me about Smart India Hackathon 2026 (Civic Sentinel).",
        "What did he do during his Manipal FPGA Internship?",
        "Compare CNN, RNN, and LSTM from his Manipal internship.",
      ],
    };
  }

  // Skills & Tools
  if (/skill|technolog|stack|tool|vivado|modelsim|python|verilog|c\b|java/i.test(q)) {
    const skillsList = Object.entries(knowledge.skillsByCategory)
      .map(([cat, list]) => `* **${cat}**: ${list.join(", ")}`)
      .join("\n");
    return {
      text: `### Technical Skills & EDA Stack\n\n${skillsList}\n\nShreyas works across **Xilinx Vivado**, **ModelSim**, **LTspice**, **MATLAB**, **KiCad**, **Arduino**, **Python**, **C**, **TypeScript / Next.js 15**, **FastAPI**, and **Firebase**.`,
      followUps: [
        "Which project best demonstrates his RTL skills?",
        "What tech stack and security rules power LocalSeva?",
        "Is he stronger in hardware or software?",
      ],
    };
  }

  // Certifications & Achievements
  if (/certif|award|achiev|honor|badge/i.test(q)) {
    const certs = knowledge.certifications.length
      ? knowledge.certifications.map((c) => `* ${c.name}${c.issuer ? ` — *${c.issuer}*` : ""}`).join("\n")
      : "* Verified credentials are showcased in the **Certifications** section below.";
    const achs = knowledge.achievements.length
      ? knowledge.achievements.map((a) => `* **${a.title}**${a.description ? ` — ${a.description}` : ""}`).join("\n")
      : "* **Smart India Hackathon 2026** (Phase I Internal Hackathon, Team Civic Sentinel — PS SIH26102).";
    return {
      text: `### Certifications & Achievements\n\n#### Certifications\n${certs}\n\n#### Achievements\n${achs}`,
      followUps: [
        "Tell me about Smart India Hackathon 2026 (Civic Sentinel).",
        "What is his educational background at NMAMIT?",
        "List all 11 projects Shreyas has built.",
      ],
    };
  }

  // Testimonials
  if (/testimonial|review|feedback|recommend|people say/i.test(q)) {
    if (knowledge.testimonials.length > 0) {
      return {
        text: `### What People Say\n\n${knowledge.testimonials
          .slice(0, 4)
          .map(
            (t) =>
              `* "${t.content}" — **${t.author_name}**${t.relationship ? ` (*${t.relationship}*)` : ""}`
          )
          .join("\n")}`,
        followUps: [
          "Why should a company hire Shreyas?",
          "List all 11 projects Shreyas has built.",
          "How can I contact Shreyas?",
        ],
      };
    }
    return {
      text: `You can read verified peer and mentor reviews directly in the **Testimonials** section on the portfolio homepage.`,
      followUps: [
        "Why should a company hire Shreyas?",
        "Tell me about Shreyas.",
        "How can I contact Shreyas?",
      ],
    };
  }

  // Education
  if (/education|college|university|nmamit|nitte|degree|b\.?tech|branch/i.test(q)) {
    const edu = knowledge.education
      .map((e) => `* **${e.degree}** in **${e.field}** — ${e.institution}`)
      .join("\n");
    return {
      text: `### Educational Background\n\n${edu}\n\nCore coursework spans VLSI Design, Digital Electronics, Analog Electronic Circuits, Embedded Systems, Computer Architecture, Signals & Systems, and Control Engineering.`,
      followUps: [
        "What are his strongest technical skills?",
        "Tell me about his Manipal FPGA Internship.",
        "What are his long-term career goals?",
      ],
    };
  }

  // Contact / Resume
  if (/contact|email|reach|hire|connect|linkedin|resume|cv/i.test(q)) {
    return {
      text: `### Connect with Shreyas\n\n* **Email**: [${knowledge.contact.email}](mailto:${knowledge.contact.email})\n* **LinkedIn**: [linkedin.com/in/shreyas-aradhya-0b9592321](${knowledge.contact.linkedin})\n* **GitHub**: [@shreyasjaradhya](${knowledge.contact.github})\n${knowledge.contact.resumeUrl ? `* **Resume / CV**: [Download Resume ↗](${knowledge.contact.resumeUrl})\n` : `* **Resume / CV**: Click the **Resume** button in the top navigation bar.\n`}* **Contact Form**: Scroll to the **Contact** section on the homepage.`,
      followUps: [
        "Why should a company hire Shreyas?",
        "Show me all live demo websites.",
        "List all 11 projects Shreyas has built.",
      ],
    };
  }

  // Career Goals
  if (/career|interest|goal|future|aspiration/i.test(q)) {
    return {
      text: `### Career Direction & Engineering Goals\n\nShreyas aims to build high-impact systems across **VLSI Design, FPGA Architecture, and Intelligent Hardware-Software Co-Design**:\n\n* **RTL Design & Verification** — Synthesizable Verilog/SystemVerilog with coverage-driven testbenches.\n* **FPGA / Edge-AI Acceleration** — Deploying quantized neural models (like Q16.16) on reconfigurable silicon.\n* **Applied ML & Systems Engineering** — Practical products combining data/ML intelligence with clean UX.`,
      followUps: [
        "What engineering roles is he the best fit for?",
        "Tell me about his Manipal FPGA Internship.",
        "Explain the Factory Wireless Interference Manager results.",
      ],
    };
  }

  // About / Bio
  if (/shreyas|who is|who are you|about you|tell me about|introduce|bio/i.test(q)) {
    return {
      text: `### About ${knowledge.engineerName}\n\n${knowledge.bio}\n\n* **Institution**: ${knowledge.institution}\n* **Portfolio Highlights**: **${knowledge.projects.length} engineering & software projects**, **Smart India Hackathon 2026** (Team Civic Sentinel), and his **Manipal FPGA Internship**.\n* **Links**: [GitHub](${knowledge.contact.github}) · [LinkedIn](${knowledge.contact.linkedin})`,
      followUps: [
        "List all 11 projects Shreyas has built.",
        "What are his strongest technical skills?",
        "Show me all live demo websites.",
      ],
    };
  }

  // Honest, helpful grounded response for topics not documented in portfolio
  return {
    text: `That specific detail isn't explicitly listed in Shreyas's verified portfolio right now.\n\nHere's what I *can* walk you through:\n* **All ${knowledge.projects.length} projects** — including **LocalSeva**, **Factory Wireless Interference Manager**, **Solar PV MPPT**, **FIFO Buffer**, **Digital Timer FPGA**, and more.\n* **Experiences** — **Smart India Hackathon 2026 (Civic Sentinel)** and **Manipal Engineering Internship (Q16.16 FPGA)**.\n* **Skills, Education, Live Demos & Contact** — plus core ECE concepts like FWFT, Sallen-Key, Moore vs. Mealy, P&O MPPT, and FFT.\n\nTry asking one of the follow-up prompts below!`,
    followUps: [
      "List all 11 projects Shreyas has built.",
      "What are his strongest technical skills?",
      "Tell me about Smart India Hackathon 2026 (Civic Sentinel).",
    ],
  };
}

function createTextStream(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      const tokens = text.split(/(\s+)/);
      let i = 0;
      function push() {
        if (i >= tokens.length) {
          controller.close();
          return;
        }
        const chunk = tokens.slice(i, i + 5).join("");
        controller.enqueue(encoder.encode(chunk));
        i += 5;
        setTimeout(push, 8);
      }
      push();
    },
  });
}

// -------------------------------------------------------------
// Main Dispatcher
// -------------------------------------------------------------
export async function dispatchAIChat(options: DispatchOptions): Promise<DispatchResult> {
  // Generate smart contextual follow-ups alongside any provider
  const contextual = generateSmartResponse(options.messages, options.knowledge);
  const followUps = contextual.followUps;

  // 1. Google Gemini 2.5 Flash
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey.trim()) {
    try {
      const stream = await callGemini(geminiKey.trim(), options);
      return { stream, provider: "Gemini 2.5 Flash", followUps };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("Gemini call failed, falling back:", msg);
    }
  }

  // 2. OpenAI GPT-4o-mini
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey && openaiKey.trim()) {
    try {
      const stream = await callOpenAICompatible(
        "https://api.openai.com/v1/chat/completions",
        openaiKey.trim(),
        "gpt-4o-mini",
        options
      );
      return { stream, provider: "OpenAI GPT-4o-mini", followUps };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("OpenAI call failed, falling back:", msg);
    }
  }

  // 3. Groq Llama 3.3 70B
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey && groqKey.trim()) {
    try {
      const stream = await callOpenAICompatible(
        "https://api.groq.com/openai/v1/chat/completions",
        groqKey.trim(),
        "llama-3.3-70b-versatile",
        options
      );
      return { stream, provider: "Llama 3.3 70B", followUps };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("Groq call failed, falling back:", msg);
    }
  }

  // 4. Smart Grounded Portfolio AI Engine (multi-turn context + all 11 projects)
  return {
    stream: createTextStream(contextual.text),
    provider: "Grounded AI Engine",
    followUps,
  };
}
