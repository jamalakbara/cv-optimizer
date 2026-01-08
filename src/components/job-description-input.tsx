"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FileSearch } from "lucide-react";

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function JobDescriptionInput({ value, onChange, disabled }: JobDescriptionInputProps) {
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="job-description" className="flex items-center gap-2">
          <FileSearch className="w-4 h-4" />
          Job Description
        </Label>
        <Badge variant="secondary" className="text-xs">
          {wordCount} words
        </Badge>
      </div>
      <Textarea
        id="job-description"
        placeholder="Paste the job description here... (e.g. We are looking for a Senior Software Engineer with experience in React, Next.js...)"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-[200px] resize-none font-mono text-sm"
      />
      <p className="text-xs text-muted-foreground">
        Paste the full job description for accurate ATS matching and gap analysis.
      </p>
    </div>
  );
}
