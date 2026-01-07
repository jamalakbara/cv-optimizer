# Product Requirements Document: **CV Optimizer AI**

**Version:** 1.0

**Status:** MVP Specification

**Owner:** Solo Founder (Full-Stack Developer)

**Target Price:** $10/month

---

## 1. Project Vision

**CV Optimizer AI** is a technical-first career utility for software engineers. It solves "The Black Hole" problem—where high-quality developer resumes are rejected by ATS filters due to poor semantic matching or lack of quantified metrics.

## 2. User Persona

* **The "Mid-Level" Hunter:** A developer with 2–5 years of experience looking for a senior role. They are tech-savvy, value efficiency, and are willing to pay for a tool that "speaks their language" (Next.js, Python, RAG, etc.).

---

## 3. Core Functional Requirements (The MVP)

### 3.1 PDF Parsing & Analysis

* **PDF Upload:** Accept standard `.pdf` resumes.
* **Text Extraction:** Extract raw text using `pdf-parse` (Server-side) or `pdf.js` (Client-side for 0-cost).
* **JD Analysis:** A simple text area for users to paste the Job Description.

### 3.2 The "Senior Recruiter" Audit

* **ATS Scoring:** A 0–100 score based on semantic alignment with the JD.
* **Semantic Gap Report:** Identify skills the JD asks for that are missing or weakly described in the CV.
* **Metric Enhancement:** AI must identify "weak" bullet points (e.g., *"I built a dashboard"*) and suggest "Power" versions (*"Engineered a real-time dashboard using Next.js that reduced user churn by 12%"*).

### 3.3 ATS-Safe Export

* **React-PDF Generation:** Convert the optimized text back into a high-quality, searchable PDF.
* **Template Choice:** Provide 2-3 "Standard Academic" and "Modern Dev" templates (Single-column only to ensure 100% ATS readability).

### 3.4 Dashboard & History

* **Saved CVs:** Users can save multiple versions of their CV in Supabase.
* **Job History:** Track which CV was sent to which company.

---

## 4. Technical Architecture (2026 Zero-Dollar Stack)

| Component | Technology | Reasoning |
| --- | --- | --- |
| **Framework** | Next.js 15 (App Router) | Unified JS stack; Server Actions for speed. |
| **Auth & DB** | Supabase (Free Tier) | Built-in Postgres + Auth + Storage for PDFs. |
| **AI Processing** | OpenAI `gpt-4o-mini` | Cheapest/fastest model for text analysis. |
| **Email** | Resend (Free Tier) | Sending optimized PDFs to users' inboxes. |
| **PDF Generation** | `@react-pdf/renderer` | Client-side, vector-based, ATS-friendly PDFs. |

---

## 5. Non-Functional Requirements

* **Privacy (GDPR/COPPA):** Personal data must be encrypted. Users must be able to "Wipe Data" in one click.
* **Performance:** Initial audit must return within **10 seconds**. Use "Streaming" for a live-typing effect.
* **Payloads:** Handle PDF files up to **4.5MB** (Vercel's standard limit).

---

## 6. Success Metrics (KPIs)

1. **Retention:** % of users who optimize >3 resumes within their first 30 days.
2. **Referral:** % of users who share a "Match Score" on LinkedIn.
3. **Revenue:** 50 active subscribers ($500 MRR) within the first 60 days.

---

## 7. The 4-Week Launch Roadmap

* **Week 1: The Foundation.** Set up Next.js + Supabase Auth. Build the PDF-to-Text extraction logic.
* **Week 2: The Brain.** Implement the OpenAI "Senior Recruiter" Audit. Create the "Gap Report" UI.
* **Week 3: The Output.** Build the React-PDF templates. Ensure they pass manual ATS tests (searchable text).
* **Week 4: The Business.** Connect Stripe for the $10/mo gate. Launch private beta to 10 friends.