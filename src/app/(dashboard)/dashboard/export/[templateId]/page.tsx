"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, Mail, Loader2, CheckCircle, Sparkles, AlertCircle, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useResumeStore } from "@/lib/stores/resume-store";

const templateNames: Record<string, string> = {
  "academic": "Academic Standard",
  "modern-dev": "Modern Developer",
  "minimal": "Ultra Minimal",
};

export default function ExportPage() {
  const params = useParams();
  const templateId = params.templateId as string;
  const templateName = templateNames[templateId] || "Template";

  const { parsedCV, auditResult, applySummary, addSkills } = useResumeStore();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    summary: "",
  });

  const [experienceItems, setExperienceItems] = useState<
    { title: string; company: string; period: string; bullets: string[] }[]
  >([]);

  const [educationItems, setEducationItems] = useState<
    { degree: string; school: string; year: string }[]
  >([]);

  const [projectItems, setProjectItems] = useState<
    { name: string; description: string; techStack: string[] }[]
  >([]);

  const [certItems, setCertItems] = useState<
    { name: string; issuer: string; year: string }[]
  >([]);

  const [skillsInput, setSkillsInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Pre-fill form with parsed CV data
  useEffect(() => {
    if (parsedCV) {
      setFormData({
        name: parsedCV.name || "",
        email: parsedCV.email || "",
        phone: parsedCV.phone || "",
        location: parsedCV.location || "",
        title: parsedCV.title || "",
        summary: parsedCV.summary || "",
      });
      setSkillsInput(parsedCV.skills?.join(", ") || "");
      setExperienceItems(parsedCV.experience || []);
      setEducationItems(parsedCV.education || []);
      setProjectItems(parsedCV.projects?.map(p => ({
        name: p.name,
        description: p.description,
        techStack: p.techStack || []
      })) || []);
      setCertItems(parsedCV.certifications || []);
    }
  }, [parsedCV]);

  // Apply AI-improved summary
  const handleApplySummary = () => {
    if (auditResult?.improvedSummary) {
      setFormData({ ...formData, summary: auditResult.improvedSummary });
      applySummary(auditResult.improvedSummary);
      toast.success("Summary updated!");
    }
  };

  // Apply suggested skills
  const handleAddSuggestedSkills = () => {
    if (auditResult?.suggestedSkills) {
      const currentSkills = skillsInput.split(",").map(s => s.trim()).filter(Boolean);
      const newSkills = [...new Set([...currentSkills, ...auditResult.suggestedSkills])];
      setSkillsInput(newSkills.join(", "));
      addSkills(auditResult.suggestedSkills);
      toast.success("Skills added!");
    }
  };

  // Apply bullet improvement
  const applyBulletImprovement = (expIndex: number, bulletIndex: number, newBullet: string) => {
    const updated = [...experienceItems];
    updated[expIndex].bullets[bulletIndex] = newBullet;
    setExperienceItems(updated);
    toast.success("Improvement applied!");
  };

  const handleDownload = async () => {
    if (!formData.name || !formData.email) {
      toast.error("Please fill in name and email");
      return;
    }

    setIsGenerating(true);
    try {
      const resumeData = {
        ...formData,
        skills: skillsInput.split(",").map(s => s.trim()).filter(Boolean),
        experience: experienceItems,
        education: educationItems,
        projects: projectItems,
        certifications: certItems,
      };

      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, resumeData }),
      });

      if (!response.ok) throw new Error("Failed to generate PDF");

      const { pdf, filename } = await response.json();
      const link = document.createElement("a");
      link.href = `data:application/pdf;base64,${pdf}`;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("PDF downloaded!");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEmailSend = async () => {
    if (!formData.email || !formData.name) {
      toast.error("Please enter name and email");
      return;
    }

    setIsSending(true);
    try {
      const resumeData = {
        ...formData,
        skills: skillsInput.split(",").map(s => s.trim()).filter(Boolean),
        experience: experienceItems,
        education: educationItems,
        projects: projectItems,
        certifications: certItems,
      };

      const pdfResponse = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, resumeData }),
      });

      if (!pdfResponse.ok) throw new Error("Failed to generate PDF");

      const { pdf, filename } = await pdfResponse.json();

      const emailResponse = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfBuffer: pdf, filename, recipientEmail: formData.email }),
      });

      if (!emailResponse.ok) throw new Error("Failed to send email");
      toast.success(`Resume sent to ${formData.email}!`);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to send email");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/templates"><ArrowLeft className="w-5 h-5" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Export Resume</h1>
          <p className="text-muted-foreground mt-1">Using {templateName} template</p>
        </div>
      </div>

      {/* Status cards */}
      {parsedCV && (
        <Card className="bg-emerald-500/10 border-emerald-500/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              <div className="text-sm">
                <p className="font-medium">CV data loaded!</p>
                <p className="text-muted-foreground">Review and apply AI improvements below.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!parsedCV && (
        <Card className="bg-amber-500/10 border-amber-500/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <div className="text-sm">
                <p className="font-medium">No CV data found</p>
                <p className="text-muted-foreground">
                  <Link href="/dashboard" className="underline">Upload a CV</Link> first.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Professional Title</Label>
            <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      {/* Summary with AI improvement */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Professional Summary
            {auditResult?.improvedSummary && (
              <Button size="sm" variant="outline" onClick={handleApplySummary}>
                <Sparkles className="w-4 h-4 mr-2" />Apply AI Version
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            className="min-h-[100px]"
            value={formData.summary}
            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
          />
          {auditResult?.improvedSummary && (
            <div className="p-3 bg-emerald-500/10 rounded-md text-sm">
              <p className="text-muted-foreground mb-1">AI Suggestion:</p>
              <p>{auditResult.improvedSummary}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skills with suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Skills
            {auditResult?.suggestedSkills && auditResult.suggestedSkills.length > 0 && (
              <Button size="sm" variant="outline" onClick={handleAddSuggestedSkills}>
                <Plus className="w-4 h-4 mr-2" />Add Suggestions
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="React, TypeScript, Node.js..."
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
          />
          {auditResult?.suggestedSkills && auditResult.suggestedSkills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {auditResult.suggestedSkills.map((skill, i) => (
                <Badge key={i} variant="secondary" className="text-xs">+ {skill}</Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      {experienceItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Experience <Badge variant="secondary" className="ml-2">With AI</Badge></CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {experienceItems.map((exp, expIdx) => (
              <div key={expIdx} className="space-y-3 pb-4 border-b last:border-0">
                <div>
                  <p className="font-medium">{exp.title}</p>
                  <p className="text-sm text-muted-foreground">{exp.company} • {exp.period}</p>
                </div>
                {exp.bullets.map((bullet, bulletIdx) => {
                  const improvement = auditResult?.weakBullets?.find(
                    wb => wb.original.toLowerCase().includes(bullet.slice(0, 30).toLowerCase())
                  );
                  return (
                    <div key={bulletIdx} className="space-y-1 pl-4">
                      <Textarea
                        value={bullet}
                        onChange={(e) => {
                          const updated = [...experienceItems];
                          updated[expIdx].bullets[bulletIdx] = e.target.value;
                          setExperienceItems(updated);
                        }}
                        className="min-h-[60px] text-sm"
                      />
                      {improvement && (
                        <div className="flex items-start gap-2 p-2 bg-emerald-500/10 rounded-md">
                          <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                          <div className="text-sm flex-1">
                            <p className="text-muted-foreground">Suggestion:</p>
                            <p className="mt-1">{improvement.improved}</p>
                            <Button size="sm" variant="ghost" className="mt-2 h-7"
                              onClick={() => applyBulletImprovement(expIdx, bulletIdx, improvement.improved)}>
                              Apply
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Education */}
      {educationItems.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Education</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {educationItems.map((edu, idx) => (
              <div key={idx} className="p-3 bg-muted/50 rounded-md">
                <p className="font-medium">{edu.degree}</p>
                <p className="text-sm text-muted-foreground">{edu.school} • {edu.year}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Projects */}
      {projectItems.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Projects</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {projectItems.map((proj, idx) => (
              <div key={idx} className="space-y-2 pb-4 border-b last:border-0">
                <Input
                  placeholder="Project Name"
                  value={proj.name}
                  onChange={(e) => {
                    const updated = [...projectItems];
                    updated[idx].name = e.target.value;
                    setProjectItems(updated);
                  }}
                />
                <Textarea
                  placeholder="Description"
                  value={proj.description}
                  onChange={(e) => {
                    const updated = [...projectItems];
                    updated[idx].description = e.target.value;
                    setProjectItems(updated);
                  }}
                  className="min-h-[60px]"
                />
                <Input
                  placeholder="Tech stack (comma-separated)"
                  value={proj.techStack.join(", ")}
                  onChange={(e) => {
                    const updated = [...projectItems];
                    updated[idx].techStack = e.target.value.split(",").map(s => s.trim());
                    setProjectItems(updated);
                  }}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Certifications */}
      {certItems.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Certifications</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {certItems.map((cert, idx) => (
              <div key={idx} className="p-3 bg-muted/50 rounded-md">
                <p className="font-medium">{cert.name}</p>
                <p className="text-sm text-muted-foreground">{cert.issuer} • {cert.year}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button className="flex-1" onClick={handleDownload}
              disabled={!formData.name || !formData.email || isGenerating || isSending}>
              {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</> :
                <><Download className="w-4 h-4 mr-2" />Download PDF</>}
            </Button>
            <Button variant="outline" className="flex-1" onClick={handleEmailSend}
              disabled={!formData.email || !formData.name || isGenerating || isSending}>
              {isSending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending...</> :
                <><Mail className="w-4 h-4 mr-2" />Email to Me</>}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
