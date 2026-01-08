import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle, Sparkles, FileText, Target, Zap, Download, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">CV</span>
            </div>
            <span className="font-semibold">CV Optimizer AI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container px-4 pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <Badge variant="outline" className="px-4 py-1">
            <Sparkles className="w-3 h-3 mr-2" />
            AI-Powered Resume Optimization
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Stop Getting{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
              Filtered Out
            </span>{" "}
            by ATS
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Our AI acts as a senior tech recruiter, analyzing your resume against job descriptions
            to help you beat Applicant Tracking Systems and land more interviews.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/register">
                Start Optimizing Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#features">See How It Works</Link>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            No credit card required • 3 free audits
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container px-4 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">How It Works</h2>
          <p className="text-muted-foreground mt-2">Three simple steps to an optimized resume</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-12 -mt-12" />
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>1. Upload Resume</CardTitle>
              <CardDescription>
                Drag & drop your PDF resume. We extract the text instantly.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-12 -mt-12" />
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>2. Paste Job Description</CardTitle>
              <CardDescription>
                Add the job posting and our AI analyzes the requirements.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-12 -mt-12" />
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>3. Get AI Feedback</CardTitle>
              <CardDescription>
                Receive actionable suggestions to boost your ATS score.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* What You Get */}
      <section className="bg-muted/30 py-16 md:py-24">
        <div className="container px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">What You Get</h2>
            <p className="text-muted-foreground mt-2">Everything you need to land more interviews</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              { icon: Target, title: "ATS Score", desc: "Know your match percentage instantly" },
              { icon: Zap, title: "Gap Analysis", desc: "See missing keywords and skills" },
              { icon: Sparkles, title: "Bullet Rewrites", desc: "AI-enhanced impact statements" },
              { icon: Download, title: "PDF Export", desc: "ATS-safe templates included" },
            ].map((item) => (
              <Card key={item.title}>
                <CardContent className="pt-6">
                  <item.icon className="w-8 h-8 text-primary mb-4" />
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="container px-4 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Simple Pricing</h2>
          <p className="text-muted-foreground mt-2">Start free, upgrade when you&apos;re ready</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Free</CardTitle>
              <CardDescription>Perfect for trying out</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {["3 resume audits", "Basic ATS score", "Gap analysis", "Email support"].map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full mt-6" asChild>
                <Link href="/register">Get Started</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary">Most Popular</Badge>
            </div>
            <CardHeader>
              <CardTitle>Pro</CardTitle>
              <CardDescription>For serious job hunters</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">Rp150K</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {[
                  "Unlimited audits",
                  "Advanced AI rewrites",
                  "PDF template export",
                  "Job application tracker",
                  "Priority support",
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full mt-6" asChild>
                <Link href="/register">Upgrade to Pro</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">CV</span>
              </div>
              <span className="font-semibold">CV Optimizer AI</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Your data is encrypted and never shared</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 CV Optimizer AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
