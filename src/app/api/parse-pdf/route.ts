import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { openai } from "@/lib/openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// AI prompt to clean and structure messy PDF text
const PARSE_PROMPT = `You are a resume parser. Given messy raw text extracted from a PDF resume, your job is to:
1. Fix spacing issues (e.g., "J o h n D o e" → "John Doe", "WORKINGEXPERIENCE" → "Working Experience")
2. Extract and structure the data into clean JSON

Return ONLY valid JSON with this structure:
{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "+1 234 567 8900",
  "location": "City, Country",
  "title": "Job Title (e.g., Software Engineer)",
  "summary": "Brief professional summary if found",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "period": "Start Date - End Date",
      "bullets": ["Achievement 1", "Achievement 2"]
    }
  ],
  "education": [
    {
      "degree": "Degree Name",
      "school": "School Name",
      "year": "Year"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief description of what the project does",
      "techStack": ["Tech1", "Tech2"],
      "link": "URL if available"
    }
  ],
  "certifications": [
    {
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "year": "Year"
    }
  ],
  "skills": ["Skill1", "Skill2", "Skill3"]
}

Important:
- Fix ALL spacing issues in the text
- Extract real data from the resume, don't make up information
- If a field is not found, use empty string or empty array
- Return ONLY the JSON, no markdown or explanation`;


export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const shouldSave = formData.get("save") === "true";

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "File must be a PDF" },
        { status: 400 }
      );
    }

    // Convert File to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Use pdf2json to extract raw text
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const PDFParser = require("pdf2json");
    const pdfParser = new PDFParser();

    const parsePromise = new Promise<{ text: string; pages: number }>((resolve, reject) => {
      pdfParser.on("pdfParser_dataError", (errData: { parserError: string }) => {
        reject(new Error(errData.parserError));
      });

      pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
        let text = '';
        if (pdfData.Pages && Array.isArray(pdfData.Pages)) {
          pdfData.Pages.forEach((page: any) => {
            if (page.Texts && Array.isArray(page.Texts)) {
              page.Texts.forEach((textItem: any) => {
                if (textItem.R && Array.isArray(textItem.R)) {
                  textItem.R.forEach((r: any) => {
                    if (r.T) {
                      try {
                        text += decodeURIComponent(r.T) + ' ';
                      } catch {
                        // If decoding fails, use the raw text
                        text += r.T + ' ';
                      }
                    }
                  });
                }
              });
            }
            text += '\n';
          });
        }
        resolve({
          text: text.trim(),
          pages: pdfData.Pages?.length || 0
        });
      });

      pdfParser.parseBuffer(buffer);
    });

    const rawResult = await parsePromise;

    // Use AI to clean and structure the messy text
    let structured = {
      name: "",
      email: "",
      phone: "",
      location: "",
      title: "",
      summary: "",
      experience: [] as { title: string; company: string; period: string; bullets: string[] }[],
      education: [] as { degree: string; school: string; year: string }[],
      skills: [] as string[],
    };

    try {
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: PARSE_PROMPT },
          { role: "user", content: `Parse this resume text:\n\n${rawResult.text.slice(0, 8000)}` }
        ],
        temperature: 0.1,
        max_tokens: 2000,
      });

      const content = aiResponse.choices[0]?.message?.content || "";

      // Extract JSON from response (handle markdown code blocks)
      let jsonStr = content;
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }

      const parsed = JSON.parse(jsonStr.trim());
      structured = {
        name: parsed.name || "",
        email: parsed.email || "",
        phone: parsed.phone || "",
        location: parsed.location || "",
        title: parsed.title || "",
        summary: parsed.summary || "",
        experience: parsed.experience || [],
        education: parsed.education || [],
        skills: parsed.skills || [],
      };
    } catch (aiError) {
      console.error("AI parsing error:", aiError);
      // Fall back to basic extraction if AI fails
      const emailMatch = rawResult.text.match(/[\w.-]+@[\w.-]+\.\w+/);
      structured.email = emailMatch ? emailMatch[0] : "";
    }

    // Save to database if user is logged in and save requested
    let resumeId = null;
    let saveError = null;

    if (user && shouldSave) {
      const fileName = `${user.id}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(fileName, buffer, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        saveError = `Storage error: ${uploadError.message}`;
      } else {
        const { data: urlData } = supabase.storage
          .from("resumes")
          .getPublicUrl(fileName);

        // Use column names that match your existing table
        const { data: resumeData, error: dbError } = await supabase
          .from("resumes")
          .insert({
            user_id: user.id,
            file_name: file.name,
            supabase_url: urlData.publicUrl,
            raw_text: rawResult.text.slice(0, 10000),
          })
          .select("id")
          .single();

        if (dbError) {
          console.error("Database insert error:", dbError);
          saveError = `Database error: ${dbError.message} (Code: ${dbError.code})`;
        } else if (resumeData) {
          resumeId = resumeData.id;
          console.log("✅ Resume saved successfully with ID:", resumeId);
        }
      }
    }

    return NextResponse.json({
      text: rawResult.text,
      pages: rawResult.pages,
      structured,
      resumeId,
      saveError, // Include any save errors
    });
  } catch (error) {
    console.error("PDF parsing error:", error);
    return NextResponse.json(
      { error: "Failed to parse PDF" },
      { status: 500 }
    );
  }
}
