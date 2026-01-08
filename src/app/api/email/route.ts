import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { pdfBuffer, filename, recipientEmail } = await request.json();

    if (!pdfBuffer || !recipientEmail) {
      return NextResponse.json(
        { error: "PDF and recipient email are required" },
        { status: 400 }
      );
    }

    // Convert base64 to buffer
    const buffer = Buffer.from(pdfBuffer, "base64");

    // Send email with PDF attachment
    const { data, error } = await resend.emails.send({
      from: "CV Optimizer <noreply@cvoptimizer.app>",
      to: recipientEmail,
      subject: "Your Optimized Resume from CV Optimizer AI",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #18181b;">Your Optimized Resume</h1>
          <p style="color: #52525b;">
            Thank you for using CV Optimizer AI! Your ATS-optimized resume is attached to this email.
          </p>
          <p style="color: #52525b;">
            Tips for your job search:
          </p>
          <ul style="color: #52525b;">
            <li>Always tailor your resume to each job description</li>
            <li>Use keywords from the job posting</li>
            <li>Quantify your achievements when possible</li>
          </ul>
          <p style="color: #71717a; font-size: 14px; margin-top: 32px;">
            Best of luck with your applications!<br/>
            - The CV Optimizer AI Team
          </p>
        </div>
      `,
      attachments: [
        {
          filename: filename || "optimized-resume.pdf",
          content: buffer,
        },
      ],
    });

    if (error) {
      console.error("Email error:", error);
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    return NextResponse.json({ success: true, messageId: data?.id });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
