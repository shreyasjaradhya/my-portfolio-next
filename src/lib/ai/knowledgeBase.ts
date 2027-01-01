import {
  PROJECT_REPORTS,
  mergeWithSupplementalProjects,
  getProjectReport,
} from "../../data/projectReports";
import {
  mergeWithSupplementalExperiences,
  getExperienceDetail,
} from "../../data/experiences";
import { createPublicClient } from "../supabase/server";
import {
  getProfile,
  getProjects,
  getSkills,
  getExperiences,
  getEducation,
  getCertifications,
  getAchievements,
  getTestimonials,
} from "../supabase/queries";

export interface CompiledProject {
  title: string;
  slug: string;
  category: string;
  dateLabel?: string;
  technologies: string[];
  description: string;
  abstract: string;
  aimOrProblem: string;
  keySpecs: string[];
  architectureSteps: string[];
  componentsOrStack: Array<{ name: string; purpose: string }>;
  achievements: string[];
  futureScope: string[];
  repoUrl?: string;
  liveUrl?: string;
}

export interface CompiledExperience {
  title: string;
  organization: string;
  dateLabel?: string;
  description: string;
  overview?: string;
  highlights: string[];
  techStack: string[];
  liveUrl?: string;
  videoUrl?: string;
}

export interface PortfolioKnowledge {
  engineerName: string;
  field: string;
  institution: string;
  bio: string;
  contact: {
    github: string;
    linkedin: string;
    email: string;
    resumeUrl?: string;
  };
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startYear?: string;
    endYear?: string;
  }>;
  skillsByCategory: Record<string, string[]>;
  experiences: CompiledExperience[];
  certifications: Array<{
    name: string;
    issuer?: string;
    date?: string;
    description?: string;
  }>;
  achievements: Array<{
    title: string;
    organization?: string;
    description?: string;
  }>;
  testimonials: Array<{
    author_name: string;
    relationship?: string;
    content: string;
  }>;
  projects: CompiledProject[];
}

// In-memory cache for compiled knowledge base with 5-minute TTL
let cachedKnowledge: PortfolioKnowledge | null = null;
let lastCacheTimestamp = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function buildPortfolioKnowledge(): Promise<PortfolioKnowledge> {
  const now = Date.now();
  if (cachedKnowledge && now - lastCacheTimestamp < CACHE_TTL_MS) {
    return cachedKnowledge;
  }

  const supabase = createPublicClient();

  const [
    profileRes,
    projectsRes,
    skillsRes,
    experiencesRes,
    educationRes,
    certificationsRes,
    achievementsRes,
    testimonialsRes,
  ] = await Promise.allSettled([
    getProfile(supabase),
    getProjects(supabase),
    getSkills(supabase),
    getExperiences(supabase),
    getEducation(supabase),
    getCertifications(supabase),
    getAchievements(supabase),
    getTestimonials(supabase),
  ]);

  const profile = profileRes.status === "fulfilled" ? profileRes.value.data : null;
  const dbProjects = projectsRes.status === "fulfilled" ? projectsRes.value.data || [] : [];
  const dbSkills = skillsRes.status === "fulfilled" ? skillsRes.value.data || [] : [];
  const dbExperiences = experiencesRes.status === "fulfilled" ? experiencesRes.value.data || [] : [];
  const dbEducation = educationRes.status === "fulfilled" ? educationRes.value.data || [] : [];
  const dbCertifications = certificationsRes.status === "fulfilled" ? certificationsRes.value.data || [] : [];
  const dbAchievements = achievementsRes.status === "fulfilled" ? achievementsRes.value.data || [] : [];
  const dbTestimonials = testimonialsRes.status === "fulfilled" ? testimonialsRes.value.data || [] : [];

  // Merge DB projects with supplemental built-in projects (LocalSeva, Factory RF, Solar PV)
  const mergedProjects = mergeWithSupplementalProjects(dbProjects);
  const seenSlugs = new Set<string>();
  const compiledProjects: CompiledProject[] = [];

  for (const p of mergedProjects) {
    const report = getProjectReport(p);
    const slug = p.slug || report?.slug || p.id;
    seenSlugs.add(slug);
    compiledProjects.push({
      title: p.title,
      slug,
      category: report?.category || "Engineering Project",
      dateLabel: report?.dateLabel,
      technologies:
        p.technologies && p.technologies.length > 0
          ? p.technologies
          : report?.componentsOrStack.map((c) => c.name) || [],
      description: report?.subtitle || p.description || "",
      abstract: report?.abstract || p.description || "",
      aimOrProblem: report?.aimOrProblem || "",
      keySpecs: report?.metadata.map((m) => `${m.label}: ${m.value}`) || [],
      architectureSteps:
        report?.architectureStages.map((s) => `${s.step} ${s.title}: ${s.detail}`) || [],
      componentsOrStack: report?.componentsOrStack || [],
      achievements: report?.achievementsOrOutcomes || [],
      futureScope: report?.futureScope || [],
      repoUrl: p.github_url || report?.repoUrl || undefined,
      liveUrl: p.live_url || undefined,
    });
  }

  // Ensure every report in PROJECT_REPORTS is represented even if DB returned empty
  for (const r of Object.values(PROJECT_REPORTS)) {
    if (seenSlugs.has(r.slug)) continue;
    compiledProjects.push({
      title: r.slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      slug: r.slug,
      category: r.category,
      dateLabel: r.dateLabel,
      technologies: r.componentsOrStack.map((c) => c.name),
      description: r.subtitle,
      abstract: r.abstract,
      aimOrProblem: r.aimOrProblem,
      keySpecs: r.metadata.map((m) => `${m.label}: ${m.value}`),
      architectureSteps: r.architectureStages.map((s) => `${s.step} ${s.title}: ${s.detail}`),
      componentsOrStack: r.componentsOrStack,
      achievements: r.achievementsOrOutcomes,
      futureScope: r.futureScope,
      repoUrl: r.repoUrl,
    });
  }

  // Merge DB experiences with supplemental built-in experiences (SIH 2026 + Manipal detail)
  const mergedExperiences = mergeWithSupplementalExperiences(dbExperiences);
  const compiledExperiences: CompiledExperience[] = mergedExperiences.map((exp) => {
    const detail = getExperienceDetail(exp);
    return {
      title: exp.title,
      organization: exp.organization || "",
      dateLabel: detail?.dateLabel,
      description: exp.description || detail?.subtitle || "",
      overview: detail?.overview,
      highlights: detail
        ? detail.impactAndBenefits.slice(0, 6)
        : [],
      techStack: detail
        ? detail.techStack.map((t) => `${t.category}: ${t.tools}`)
        : exp.technologies || [],
      liveUrl: detail?.liveUrl,
      videoUrl: detail?.videoUrl,
    };
  });

  // Group skills by category
  const skillsByCategory: Record<string, string[]> = {};
  if (dbSkills.length > 0) {
    for (const skill of dbSkills) {
      const cat = skill.category || "General Engineering";
      if (!skillsByCategory[cat]) skillsByCategory[cat] = [];
      skillsByCategory[cat].push(skill.name);
    }
  } else {
    skillsByCategory["Hardware & VLSI"] = [
      "VLSI Design",
      "FPGA Development",
      "Digital Electronics",
      "Hardware Verification",
      "PCB Design",
      "Verilog HDL / SystemVerilog",
    ];
    skillsByCategory["Programming & Web"] = [
      "Python",
      "C",
      "Java",
      "TypeScript",
      "Next.js",
      "React",
      "FastAPI",
    ];
    skillsByCategory["Tools & EDA"] = [
      "Xilinx Vivado",
      "MATLAB",
      "KiCad",
      "LTspice",
      "ModelSim / QuestaSim",
    ];
    skillsByCategory["Embedded Systems"] = [
      "Arduino",
      "Embedded C/C++",
      "Sensor Interfacing",
      "Microcontrollers",
    ];
  }

  const result: PortfolioKnowledge = {
    engineerName: profile?.name || "J Shreyas Aradhya",
    field: profile?.title || "Electronics and Communication Engineering",
    institution: "NMAM Institute of Technology (NMAMIT), Nitte",
    bio:
      profile?.bio ||
      "Undergraduate student in Electronics and Communication Engineering at NMAM Institute of Technology (NMAMIT), Nitte, focused on VLSI design, FPGA development, digital logic, synthesizable RTL modeling, embedded systems, and applied ML / full-stack engineering.",
    contact: {
      github: profile?.github_url || "https://github.com/shreyasjaradhya",
      linkedin: profile?.linkedin_url || "https://www.linkedin.com/in/shreyas-aradhya-0b9592321",
      email: profile?.email || "shreyasjaradhya@gmail.com",
      resumeUrl: profile?.resume_url || undefined,
    },
    education:
      dbEducation.length > 0
        ? dbEducation.map((e) => ({
            institution: e.institution,
            degree: e.degree,
            field: e.field || "Electronics and Communication Engineering",
            startYear: e.start_date ? String(e.start_date) : undefined,
            endYear: e.end_date ? String(e.end_date) : undefined,
          }))
        : [
            {
              institution: "NMAM Institute of Technology (NMAMIT), Nitte",
              degree: "B.Tech",
              field: "Electronics and Communication Engineering",
            },
          ],
    skillsByCategory,
    experiences: compiledExperiences,
    certifications: dbCertifications.map((c) => ({
      name: c.name,
      issuer: c.issuer || undefined,
      date: c.issue_date || undefined,
      description: c.description || undefined,
    })),
    achievements: dbAchievements.map((a) => ({
      title: a.title,
      description: a.description || undefined,
    })),
    testimonials: dbTestimonials.map((t) => ({
      author_name: t.author_name,
      relationship: t.relationship || undefined,
      content: t.content,
    })),
    projects: compiledProjects,
  };

  cachedKnowledge = result;
  lastCacheTimestamp = Date.now();
  return result;
}

export function formatKnowledgeForPrompt(knowledge: PortfolioKnowledge): string {
  const skillsList = Object.entries(knowledge.skillsByCategory)
    .map(([cat, list]) => `  - **${cat}**: ${list.join(", ")}`)
    .join("\n");

  const projectsList = knowledge.projects
    .map((p, idx) => {
      const components = p.componentsOrStack
        .slice(0, 8)
        .map((c) => `${c.name} (${c.purpose})`)
        .join("; ");
      const outcomes = p.achievements
        .slice(0, 4)
        .map((a) => `    * ${a}`)
        .join("\n");
      const links = [
        p.liveUrl ? `Live Demo: ${p.liveUrl}` : null,
        p.repoUrl ? `GitHub: ${p.repoUrl}` : null,
        `Portfolio Report: /projects/${p.slug}`,
      ]
        .filter(Boolean)
        .join(" | ");
      return `### Project ${idx + 1}: ${p.title}
- **Category**: ${p.category}${p.dateLabel ? ` (${p.dateLabel})` : ""}
- **Summary**: ${p.description}
- **Abstract**: ${p.abstract}
- **Key Specs**: ${p.keySpecs.join(" | ")}
- **Stack / Components**: ${components}
- **Verified Outcomes**:
${outcomes}
- **Links**: ${links}`;
    })
    .join("\n\n");

  const expList = knowledge.experiences
    .map((e) => {
      const stack = e.techStack.length ? `\n  - Tech: ${e.techStack.join(" | ")}` : "";
      const highlights = e.highlights.length
        ? `\n  - Highlights: ${e.highlights.join("; ")}`
        : "";
      const links = [e.liveUrl ? `Live: ${e.liveUrl}` : null, e.videoUrl ? `Video: ${e.videoUrl}` : null]
        .filter(Boolean)
        .join(" | ");
      return `- **${e.title}** (${e.organization}${e.dateLabel ? `, ${e.dateLabel}` : ""}): ${e.description}${e.overview ? ` ${e.overview}` : ""}${stack}${highlights}${links ? `\n  - Links: ${links}` : ""}`;
    })
    .join("\n\n");

  const eduList = knowledge.education
    .map((e) => `- ${e.degree} in ${e.field} — ${e.institution}`)
    .join("\n");

  const certList = knowledge.certifications.length
    ? knowledge.certifications
        .map((c) => `- ${c.name}${c.issuer ? ` (${c.issuer})` : ""}${c.date ? `, ${c.date}` : ""}`)
        .join("\n")
    : "- Certifications are updated regularly on LinkedIn and the portfolio Certifications section.";

  const achList = knowledge.achievements.length
    ? knowledge.achievements
        .map((a) => `- **${a.title}**${a.description ? `: ${a.description}` : ""}`)
        .join("\n")
    : "- Smart India Hackathon 2026 Phase I Internal Hackathon participant (Team Civic Sentinel, PS SIH26102).";

  const testList = knowledge.testimonials.length
    ? knowledge.testimonials
        .map((t) => `- "${t.content}" — **${t.author_name}**${t.relationship ? ` (${t.relationship})` : ""}`)
        .join("\n")
    : "- View the Testimonials section on the portfolio homepage.";

  return `
=== VERIFIED PORTFOLIO KNOWLEDGE BASE (${knowledge.projects.length} PROJECTS, ${knowledge.experiences.length} EXPERIENCES) ===
**Name**: ${knowledge.engineerName}
**Specialization**: ${knowledge.field}
**Institution**: ${knowledge.institution}
**Contact**: GitHub: ${knowledge.contact.github} | LinkedIn: ${knowledge.contact.linkedin} | Email: ${knowledge.contact.email}${knowledge.contact.resumeUrl ? ` | Resume: ${knowledge.contact.resumeUrl}` : ""}

**Biography**:
${knowledge.bio}

**Education**:
${eduList}

**Technical Skills**:
${skillsList}

**Experiences & Internships**:
${expList}

**Certifications**:
${certList}

**Achievements**:
${achList}

**Testimonials**:
${testList}

**Engineering & Software Projects (${knowledge.projects.length} Total)**:
${projectsList}
=========================================
`;
}
