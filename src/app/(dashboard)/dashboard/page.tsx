"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PDFUploader } from "@/components/pdf-uploader";
import { JobDescriptionInput } from "@/components/job-description-input";
import { ATSScoreRing } from "@/components/ats-score-ring";
import { GapReport } from "@/components/gap-report";
import { BulletEnhancer } from "@/components/bullet-enhancer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, FileText, Target, Zap, Download, Crown, CheckCircle } from "lucide-react";
import { type AuditResult } from "@/lib/openai";
import { useUserStore } from "@/lib/stores/user-store";
import { useResumeStore } from "@/lib/stores/resume-store";
import { toast } from "sonner";
import Link from "next/link";

export default function DashboardPage() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [wasCached, setWasCached] = useState(false);

  // Usage tracking from store
  const { isPro, canRunAudit, getRemainingAudits, incrementAuditCount } = useUserStore();
  const remainingAudits = getRemainingAudits();

  // Resume store for connecting to export
  const { setParsedCV, setAuditResult: storeAuditResult, setResumeId, setJobDescription: storeJD } = useResumeStore();

  const handleFileSelect = useCallback(async (file: File) => {
    setSelectedFile(file);
    setIsParsing(true);
    setAuditResult(null);
    setStreamingText("");
    setWasCached(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("save", "true"); // Request to save in DB

      const response = await fetch("/api/parse-pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to parse PDF");
      }

      const data = await response.json();
      setResumeText(data.text);

      // Store structured data for export
      if (data.structured) {
        setParsedCV({
          ...data.structured,
          rawText: data.text,
        });
      }

      // Store resume ID if saved
      if (data.resumeId) {
        setResumeId(data.resumeId);
        toast.success("Resume saved to your account");
      } else if (data.saveError) {
        // Show error if save failed
        toast.error(`Failed to save resume: ${data.saveError}`);
        console.error("Save error:", data.saveError);
      }
    } catch (error) {
      console.error("Error parsing PDF:", error);
      toast.error("Failed to parse PDF");
    } finally {
      setIsParsing(false);
    }
  }, [setParsedCV, setResumeId]);

  const runAudit = async () => {
    if (!resumeText || !jobDescription) return;

    setIsLoading(true);
    setAuditResult(null);
    setStreamingText("");
    setWasCached(false);

    try {
      // Store job description for export reference
      storeJD(jobDescription);

      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription }),
      });

      // Handle usage limit from server
      if (response.status === 403) {
        const error = await response.json();
        toast.error(error.message || "You've used all your free audits. Upgrade to Pro!");
        setIsLoading(false);
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to run audit");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) return;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(line => line.startsWith("data: "));

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              setStreamingText(prev => prev + data.content);
            }
            if (data.done && data.auditResult) {
              setAuditResult(data.auditResult);
              storeAuditResult(data.auditResult);

              if (data.cached) {
                setWasCached(true);
                toast.info("Results loaded from cache (same CV+JD combination)");
              } else {
                incrementAuditCount();
              }
            }
          } catch (e) {
            // Skip malformed JSON
          }
        }
      }
    } catch (error) {
      console.error("Error running audit:", error);
      toast.error("Failed to run audit");
    } finally {
      setIsLoading(false);
    }
  };

  const isAuditReady = resumeText && jobDescription && !isLoading && !isParsing;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">CV Optimizer</h1>
        <p className="text-muted-foreground mt-1">
          Upload your resume and job description to get AI-powered optimization suggestions.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Panel - Input */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Your Resume
              </CardTitle>
              <CardDescription>
                Upload your PDF resume to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PDFUploader
                onFileSelect={handleFileSelect}
                isLoading={isParsing}
              />
              {resumeText && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 p-3 bg-muted/50 rounded-lg"
                >
                  <p className="text-sm text-muted-foreground">
                    ✓ Resume parsed: {resumeText.split(/\s+/).length} words extracted
                  </p>
                </motion.div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Job Description
              </CardTitle>
              <CardDescription>
                Paste the job posting you&apos;re applying for
              </CardDescription>
            </CardHeader>
            <CardContent>
              <JobDescriptionInput
                value={jobDescription}
                onChange={setJobDescription}
                disabled={isLoading}
              />
            </CardContent>
          </Card>

          <Button
            size="lg"
            className="w-full"
            onClick={runAudit}
            disabled={!isAuditReady}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Optimize My CV
              </>
            )}
          </Button>
        </div>

        {/* Right Panel - Results */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {isLoading && !auditResult ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="h-full min-h-[400px] flex flex-col items-center justify-center">
                  <CardContent className="text-center space-y-4">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                    </div>
                    <div>
                      <p className="font-medium">Analyzing your resume...</p>
                      <p className="text-sm text-muted-foreground">
                        Our AI recruiter is reviewing your CV
                      </p>
                    </div>
                    {streamingText && (
                      <div className="mt-4 p-4 bg-muted/50 rounded-lg max-h-48 overflow-y-auto">
                        <pre className="text-xs text-left whitespace-pre-wrap font-mono">
                          {streamingText.slice(0, 500)}...
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ) : auditResult ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Score Card */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">ATS Match Score</h3>
                        <p className="text-sm text-muted-foreground">
                          Based on keyword matching and relevance
                        </p>
                      </div>
                      <ATSScoreRing score={auditResult.atsScore} size="md" />
                    </div>

                    <Separator className="my-4" />

                    {/* Score Breakdown */}
                    <div className="space-y-3">
                      {Object.entries(auditResult.scoreBreakdown).map(([key, value]) => (
                        <div key={key} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                            <span className="text-muted-foreground">{value}/25</span>
                          </div>
                          <Progress value={(value / 25) * 100} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Detailed Results */}
                <Tabs defaultValue="gaps" className="w-full">
                  <TabsList className="w-full grid grid-cols-2">
                    <TabsTrigger value="gaps">
                      <Target className="w-4 h-4 mr-2" />
                      Gap Analysis
                    </TabsTrigger>
                    <TabsTrigger value="bullets">
                      <Zap className="w-4 h-4 mr-2" />
                      Enhancements
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="gaps" className="mt-4">
                    <GapReport
                      missingKeywords={auditResult.missingKeywords}
                      strengths={auditResult.strengths}
                      quickWins={auditResult.quickWins}
                      gapAnalysis={auditResult.gapAnalysis}
                    />
                  </TabsContent>
                  <TabsContent value="bullets" className="mt-4">
                    <BulletEnhancer weakBullets={auditResult.weakBullets} />
                  </TabsContent>
                </Tabs>

                {/* Export Button */}
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Ready to export?</h4>
                        <p className="text-sm text-muted-foreground">
                          Generate an ATS-optimized PDF
                        </p>
                      </div>
                      <Button asChild>
                        <Link href="/dashboard/templates">
                          <Download className="w-4 h-4 mr-2" />
                          Choose Template
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Card className="h-full min-h-[400px] flex flex-col items-center justify-center border-dashed">
                  <CardContent className="text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                      <Sparkles className="w-7 h-7 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Your analysis will appear here</p>
                      <p className="text-sm text-muted-foreground">
                        Upload a resume and paste a job description to get started
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
