import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Calendar, Target, AlertTriangle } from "lucide-react";

export default async function ResumesPage() {
  const supabase = await createClient();

  // Fetch user's resumes
  const { data: resumes, error } = await supabase
    .from("resumes")
    .select(`
      *,
      audit_reports(count)
    `)
    .order("created_at", { ascending: false });

  // Debug: log any errors
  if (error) {
    console.error("Resumes fetch error:", error);
  }

  // Check if table doesn't exist
  const tableError = error?.code === "42P01" || error?.message?.includes("does not exist");

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Resumes</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your resume versions
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard">
            <Plus className="w-4 h-4 mr-2" />
            New Audit
          </Link>
        </Button>
      </div>

      {tableError ? (
        <Card className="border-amber-500/50 bg-amber-500/10">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center mb-4">
              <AlertTriangle className="w-7 h-7 text-amber-500" />
            </div>
            <h3 className="font-semibold mb-1">Database Setup Required</h3>
            <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
              The database tables haven&apos;t been created yet. Run the SQL schema in your Supabase Dashboard.
            </p>
            <code className="text-xs bg-muted p-2 rounded mb-4">docs/DATABASE_SCHEMA.SQL</code>
            <Button asChild variant="outline">
              <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">
                Open Supabase Dashboard
              </a>
            </Button>
          </CardContent>
        </Card>
      ) : resumes && resumes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <Card key={resume.id} className="hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="secondary">
                    {resume.audit_reports?.[0]?.count || 0} audits
                  </Badge>
                </div>
                <CardTitle className="text-base mt-3 line-clamp-1">
                  {resume.file_name}
                </CardTitle>
                <CardDescription className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(resume.created_at).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" asChild>
                    <Link href={`/dashboard/audit/${resume.id}`}>
                      <Target className="w-4 h-4 mr-2" />
                      View Audits
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <FileText className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">No resumes yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Upload your first resume to get started
            </p>
            <Button asChild>
              <Link href="/dashboard">
                <Plus className="w-4 h-4 mr-2" />
                Upload Resume
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
