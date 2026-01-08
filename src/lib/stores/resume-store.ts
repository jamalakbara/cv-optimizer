import { create } from "zustand";
import { persist } from "zustand/middleware";

// Structured CV data type
export interface ParsedCV {
  name: string;
  email: string;
  phone: string;
  location: string;
  title: string;
  summary: string;
  experience: {
    title: string;
    company: string;
    period: string;
    bullets: string[];
  }[];
  education: {
    degree: string;
    school: string;
    year: string;
  }[];
  projects: {
    name: string;
    description: string;
    techStack: string[];
    link?: string;
  }[];
  certifications: {
    name: string;
    issuer: string;
    year: string;
  }[];
  skills: string[];
  rawText: string;
}

export interface AuditResultData {
  atsScore: number;
  scoreBreakdown: Record<string, number>;
  missingKeywords: string[];
  improvedSummary?: string;
  suggestedSkills?: string[];
  strengths: string[];
  quickWins: string[];
  gapAnalysis: string;
  weakBullets: {
    original: string;
    improved: string;
    issue?: string;
  }[];
  projectImprovements?: {
    original: string;
    improved: string;
  }[];
}

interface ResumeState {
  parsedCV: ParsedCV | null;
  auditResult: AuditResultData | null;
  resumeId: string | null;
  jobDescription: string;

  setParsedCV: (cv: ParsedCV) => void;
  setAuditResult: (result: AuditResultData) => void;
  setResumeId: (id: string) => void;
  setJobDescription: (jd: string) => void;
  applyImprovement: (originalBullet: string, improvedBullet: string) => void;
  applySummary: (newSummary: string) => void;
  addSkills: (skills: string[]) => void;
  clearSession: () => void;
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => ({
      parsedCV: null,
      auditResult: null,
      resumeId: null,
      jobDescription: "",

      setParsedCV: (cv) => set({ parsedCV: cv }),
      setAuditResult: (result) => set({ auditResult: result }),
      setResumeId: (id) => set({ resumeId: id }),
      setJobDescription: (jd) => set({ jobDescription: jd }),

      applyImprovement: (originalBullet, improvedBullet) => {
        const { parsedCV } = get();
        if (!parsedCV) return;

        const updatedExperience = parsedCV.experience.map(exp => ({
          ...exp,
          bullets: exp.bullets.map(b =>
            b === originalBullet ? improvedBullet : b
          ),
        }));

        set({ parsedCV: { ...parsedCV, experience: updatedExperience } });
      },

      applySummary: (newSummary) => {
        const { parsedCV } = get();
        if (!parsedCV) return;
        set({ parsedCV: { ...parsedCV, summary: newSummary } });
      },

      addSkills: (skills) => {
        const { parsedCV } = get();
        if (!parsedCV) return;
        const existingSkills = new Set(parsedCV.skills.map(s => s.toLowerCase()));
        const newSkills = skills.filter(s => !existingSkills.has(s.toLowerCase()));
        set({ parsedCV: { ...parsedCV, skills: [...parsedCV.skills, ...newSkills] } });
      },

      clearSession: () => set({
        parsedCV: null,
        auditResult: null,
        resumeId: null,
        jobDescription: "",
      }),
    }),
    { name: "cv-optimizer-resume" }
  )
);
