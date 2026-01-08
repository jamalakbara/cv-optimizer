import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { resumeData } = await request.json();

    if (!resumeData || !resumeData.name) {
      return NextResponse.json({ error: "Resume data with name is required" }, { status: 400 });
    }

    const { pdf, Document, Page, Text, View, StyleSheet } = await import("@react-pdf/renderer");
    const React = await import("react");

    // Use Helvetica (built-in, always works)
    const styles = StyleSheet.create({
      page: { padding: 40, fontFamily: "Helvetica", fontSize: 10, color: "#000000", backgroundColor: "#ffffff" },
      header: { marginBottom: 16 },
      name: { fontSize: 20, fontWeight: "bold", marginBottom: 2, fontFamily: "Helvetica-Bold" },
      title: { fontSize: 11, color: "#444444", marginBottom: 6 },
      contact: { fontSize: 9, color: "#444444" },
      section: { marginBottom: 14 },
      sectionTitle: { fontSize: 10, fontFamily: "Helvetica-Bold", marginBottom: 6, borderBottomWidth: 1, borderBottomColor: "#cccccc", paddingBottom: 3, textTransform: "uppercase", letterSpacing: 1 },
      summaryText: { fontSize: 10, color: "#333333", lineHeight: 1.5 },
      jobBlock: { marginBottom: 10 },
      jobTitle: { fontSize: 10, fontFamily: "Helvetica-Bold" },
      company: { fontSize: 9, color: "#555555", marginBottom: 3 },
      bullet: { flexDirection: "row", marginBottom: 2, paddingLeft: 8 },
      bulletDot: { width: 12, fontSize: 10 },
      bulletText: { flex: 1, fontSize: 9, color: "#333333" },
      eduBlock: { marginBottom: 6 },
      eduDegree: { fontSize: 10, fontFamily: "Helvetica-Bold" },
      eduSchool: { fontSize: 9, color: "#555555" },
      projectBlock: { marginBottom: 8 },
      projectName: { fontSize: 10, fontFamily: "Helvetica-Bold" },
      projectDesc: { fontSize: 9, color: "#333333", marginBottom: 2 },
      projectTech: { fontSize: 8, color: "#666666" },
      certBlock: { marginBottom: 4 },
      certName: { fontSize: 9, fontFamily: "Helvetica-Bold" },
      certIssuer: { fontSize: 8, color: "#555555" },
      skillsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
      skillBadge: { backgroundColor: "#f0f0f0", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 2, fontSize: 8 },
    });

    const pageChildren: React.ReactElement[] = [];

    // Header
    pageChildren.push(
      React.createElement(View, { key: "header", style: styles.header },
        React.createElement(Text, { style: styles.name }, resumeData.name),
        resumeData.title ? React.createElement(Text, { style: styles.title }, resumeData.title) : null,
        React.createElement(Text, { style: styles.contact },
          [resumeData.email, resumeData.phone, resumeData.location].filter(Boolean).join(" • ")
        )
      )
    );

    // Summary
    if (resumeData.summary?.trim()) {
      pageChildren.push(
        React.createElement(View, { key: "summary", style: styles.section },
          React.createElement(Text, { style: styles.sectionTitle }, "SUMMARY"),
          React.createElement(Text, { style: styles.summaryText }, resumeData.summary)
        )
      );
    }

    // Experience
    if (resumeData.experience?.length > 0) {
      const expElements: React.ReactElement[] = [];
      resumeData.experience.forEach((exp: any, i: number) => {
        const bulletEls: React.ReactElement[] = (exp.bullets || []).map((b: string, j: number) =>
          React.createElement(View, { key: `b-${i}-${j}`, style: styles.bullet },
            React.createElement(Text, { style: styles.bulletDot }, "•"),
            React.createElement(Text, { style: styles.bulletText }, b)
          )
        );
        expElements.push(
          React.createElement(View, { key: `exp-${i}`, style: styles.jobBlock },
            React.createElement(Text, { style: styles.jobTitle }, exp.title || "Position"),
            React.createElement(Text, { style: styles.company }, `${exp.company || ""} | ${exp.period || ""}`),
            ...bulletEls
          )
        );
      });
      pageChildren.push(
        React.createElement(View, { key: "experience", style: styles.section },
          React.createElement(Text, { style: styles.sectionTitle }, "EXPERIENCE"),
          ...expElements
        )
      );
    }

    // Education
    if (resumeData.education?.length > 0) {
      const eduElements = resumeData.education.map((edu: any, i: number) =>
        React.createElement(View, { key: `edu-${i}`, style: styles.eduBlock },
          React.createElement(Text, { style: styles.eduDegree }, edu.degree || "Degree"),
          React.createElement(Text, { style: styles.eduSchool }, `${edu.school || ""} • ${edu.year || ""}`)
        )
      );
      pageChildren.push(
        React.createElement(View, { key: "education", style: styles.section },
          React.createElement(Text, { style: styles.sectionTitle }, "EDUCATION"),
          ...eduElements
        )
      );
    }

    // Projects
    if (resumeData.projects?.length > 0) {
      const projElements = resumeData.projects.map((p: any, i: number) =>
        React.createElement(View, { key: `proj-${i}`, style: styles.projectBlock },
          React.createElement(Text, { style: styles.projectName }, p.name || "Project"),
          p.description ? React.createElement(Text, { style: styles.projectDesc }, p.description) : null,
          p.techStack?.length > 0 ? React.createElement(Text, { style: styles.projectTech }, `Tech: ${p.techStack.join(", ")}`) : null
        )
      );
      pageChildren.push(
        React.createElement(View, { key: "projects", style: styles.section },
          React.createElement(Text, { style: styles.sectionTitle }, "PROJECTS"),
          ...projElements
        )
      );
    }

    // Certifications
    if (resumeData.certifications?.length > 0) {
      const certElements = resumeData.certifications.map((c: any, i: number) =>
        React.createElement(View, { key: `cert-${i}`, style: styles.certBlock },
          React.createElement(Text, { style: styles.certName }, c.name || "Certification"),
          React.createElement(Text, { style: styles.certIssuer }, `${c.issuer || ""} • ${c.year || ""}`)
        )
      );
      pageChildren.push(
        React.createElement(View, { key: "certifications", style: styles.section },
          React.createElement(Text, { style: styles.sectionTitle }, "CERTIFICATIONS"),
          ...certElements
        )
      );
    }

    // Skills
    if (resumeData.skills?.length > 0) {
      const skillEls = resumeData.skills.filter((s: string) => s?.trim()).map((skill: string, i: number) =>
        React.createElement(Text, { key: `skill-${i}`, style: styles.skillBadge }, skill.trim())
      );
      pageChildren.push(
        React.createElement(View, { key: "skills", style: styles.section },
          React.createElement(Text, { style: styles.sectionTitle }, "SKILLS"),
          React.createElement(View, { style: styles.skillsGrid }, ...skillEls)
        )
      );
    }

    const doc = React.createElement(Document, {},
      React.createElement(Page, { size: "A4", style: styles.page }, ...pageChildren)
    );

    const blob = await pdf(doc).toBlob();
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const filename = (resumeData.name || "Resume").replace(/\s+/g, "_") + "_resume.pdf";

    return NextResponse.json({
      pdf: buffer.toString("base64"),
      filename,
      contentType: "application/pdf",
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF: " + (error instanceof Error ? error.message : "Unknown") },
      { status: 500 }
    );
  }
}
