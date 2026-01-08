import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function DELETE() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Delete all audit reports
    await supabase
      .from("audit_reports")
      .delete()
      .eq("user_id", user.id);

    // Delete all resumes
    await supabase
      .from("resumes")
      .delete()
      .eq("user_id", user.id);

    // Delete files from storage
    const { data: files } = await supabase.storage
      .from("resumes")
      .list(user.id);

    if (files && files.length > 0) {
      const filePaths = files.map(file => `${user.id}/${file.name}`);
      await supabase.storage.from("resumes").remove(filePaths);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete data error:", error);
    return NextResponse.json({ error: "Failed to delete data" }, { status: 500 });
  }
}
