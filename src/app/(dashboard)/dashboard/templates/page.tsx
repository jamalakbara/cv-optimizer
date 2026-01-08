"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Check } from "lucide-react";

const templates = [
  {
    id: "academic",
    name: "Academic Standard",
    description: "Traditional single-column layout, perfect for academic and corporate positions.",
    features: ["Single column", "Clean typography", "Maximum ATS compatibility"],
    popular: false,
    bgColor: "bg-blue-500/5",
    iconColor: "text-blue-500",
  },
  {
    id: "modern-dev",
    name: "Modern Developer",
    description: "Clean, minimal design tailored for software engineering roles.",
    features: ["Tech-focused layout", "Skills section", "Project highlights"],
    popular: true,
    bgColor: "bg-emerald-500/5",
    iconColor: "text-emerald-500",
  },
  {
    id: "minimal",
    name: "Ultra Minimal",
    description: "Maximum whitespace, zero distractions. 100% ATS safe.",
    features: ["Pure text focus", "No graphics", "Fastest to scan"],
    popular: false,
    bgColor: "bg-purple-500/5",
    iconColor: "text-purple-500",
  },
];

export default function TemplatesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">PDF Templates</h1>
        <p className="text-muted-foreground mt-1">
          Choose an ATS-optimized template for your resume export
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <Card
            key={template.id}
            className={`relative ${template.popular ? "border-primary" : ""}`}
          >
            {template.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary">Most Popular</Badge>
              </div>
            )}
            <CardHeader>
              <div className={`w-full aspect-[8.5/11] ${template.bgColor} rounded-lg flex items-center justify-center mb-4 border border-border/50`}>
                <FileText className={`w-12 h-12 ${template.iconColor}`} />
              </div>
              <CardTitle>{template.name}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {template.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full" asChild>
                <Link href={`/dashboard/export/${template.id}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Use Template
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Need custom templates?</h4>
              <p className="text-sm text-muted-foreground">
                Upgrade to Pro for access to premium designs and custom branding.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/dashboard/subscription">View Plans</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
