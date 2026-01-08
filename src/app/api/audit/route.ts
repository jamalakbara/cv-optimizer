import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { openai, SYSTEM_PROMPT } from "@/lib/openai";
import { getFromCache, setToCache, createAuditCacheKey } from "@/lib/redis";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { resumeText, jobDescription, resumeId } = await request.json();

    if (!resumeText || !jobDescription) {
      return new Response(
        JSON.stringify({ error: "Resume text and job description are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // SERVER-SIDE USAGE CHECK
    const { data: userStats, error: statsError } = await supabase
      .from("user_stats")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (statsError) {
      console.error("Failed to fetch user stats:", statsError);
      return new Response(
        JSON.stringify({ error: "Failed to verify usage limits" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const MAX_FREE_AUDITS = 3;
    const canRunAudit = userStats.is_pro || userStats.free_audits_used < MAX_FREE_AUDITS;

    if (!canRunAudit) {
      return new Response(
        JSON.stringify({
          error: "Free audit limit reached",
          message: "You've used all 3 free audits. Upgrade to Pro for unlimited audits.",
          limitReached: true
        }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check cache first
    const cacheKey = createAuditCacheKey(resumeText, jobDescription);
    const cachedResult = await getFromCache<any>(cacheKey);

    if (cachedResult) {
      // Return cached result immediately (non-streaming)
      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: JSON.stringify(cachedResult, null, 2) })}\n\n`));
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, auditResult: cachedResult, cached: true })}\n\n`));
          controller.close();
        },
      });

      return new Response(readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    }

    // Create streaming response from OpenAI
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `## RESUME:\n${resumeText}\n\n## JOB DESCRIPTION:\n${jobDescription}`,
        },
      ],
      stream: true,
      temperature: 0.3,
      max_tokens: 4000,
    });

    // Create a ReadableStream to send chunks to the client
    const encoder = new TextEncoder();
    let fullContent = "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            fullContent += content;
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
          }

          // Parse the complete response and save to database + cache
          try {
            const auditResult = JSON.parse(fullContent);

            // Cache the result for 24 hours
            await setToCache(cacheKey, auditResult, 86400);

            // Save audit report to database
            const { error: dbError } = await supabase
              .from("audit_reports")
              .insert({
                user_id: user.id,
                resume_id: resumeId || null,
                job_description_text: jobDescription,
                ats_score: auditResult.atsScore,
                missing_keywords: auditResult.missingKeywords,
                weak_bullets: auditResult.weakBullets,
                gap_analysis: auditResult.gapAnalysis,
              });

            if (dbError) {
              console.error("Error saving audit report:", dbError);
            }

            // Increment usage count for non-Pro users (only if not cached)
            if (!userStats.is_pro) {
              const { error: updateError } = await supabase
                .from("user_stats")
                .update({ free_audits_used: userStats.free_audits_used + 1 })
                .eq("user_id", user.id);

              if (updateError) {
                console.error("Error updating usage count:", updateError);
              }
            }

            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, auditResult })}\n\n`));
          } catch (parseError) {
            console.error("Error parsing AI response:", parseError);
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, raw: fullContent })}\n\n`));
          }

          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("Audit error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process audit" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
