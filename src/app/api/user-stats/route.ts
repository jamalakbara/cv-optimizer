import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch or create user stats
    let { data: stats, error: fetchError } = await supabase
      .from("user_stats")
      .select("*")
      .eq("user_id", user.id)
      .single();

    // If stats don't exist, create them (fallback in case trigger didn't fire)
    if (fetchError && fetchError.code === "PGRST116") {
      const { data: newStats, error: insertError } = await supabase
        .from("user_stats")
        .insert({
          user_id: user.id,
          free_audits_used: 0,
          is_pro: false,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Failed to create user stats:", insertError);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
      }

      stats = newStats;
    } else if (fetchError) {
      console.error("Failed to fetch user stats:", fetchError);
      return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }

    const maxFreeAudits = 3;
    const remainingAudits = stats.is_pro ? Infinity : Math.max(0, maxFreeAudits - stats.free_audits_used);

    return NextResponse.json({
      freeAuditsUsed: stats.free_audits_used,
      maxFreeAudits,
      remainingAudits,
      isPro: stats.is_pro,
      subscriptionEndDate: stats.subscription_end_date,
      canRunAudit: stats.is_pro || stats.free_audits_used < maxFreeAudits,
    });
  } catch (error) {
    console.error("User stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
