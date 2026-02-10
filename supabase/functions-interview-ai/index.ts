import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;
    const { action, ...params } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(JSON.stringify({ error: "AI service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "generate_question") {
      const { role, level, technology, session_id } = params;

      if (!role || !level || !technology || !session_id) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Verify session ownership
      const { data: session, error: sessionError } = await supabase
        .from("interview_sessions")
        .select("id")
        .eq("id", session_id)
        .eq("user_id", userId)
        .single();

      if (sessionError || !session) {
        console.error("Session not found or unauthorized:", sessionError);
        return new Response(JSON.stringify({ error: "Session not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get existing questions to avoid repeats
      const { data: existingQuestions } = await supabase
        .from("interview_questions")
        .select("question_text")
        .eq("session_id", session_id);

      const existingTexts = (existingQuestions || []).map((q: any) => q.question_text).join("\n- ");
      const avoidPrompt = existingTexts
        ? `\n\nDo NOT repeat these previously asked questions:\n- ${existingTexts}`
        : "";

      const prompt = `You are a technical interviewer. Generate ONE interview question for a candidate applying for a ${role} position at ${level} level, focusing on ${technology}.

The question should be:
- Appropriate for the ${level} level
- Specific to ${technology}
- Clear and concise
- Designed to test practical knowledge

Return ONLY the question text, nothing else.${avoidPrompt}`;

      console.log("Generating question for:", { role, level, technology });

      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: "You are a professional technical interviewer." },
            { role: "user", content: prompt },
          ],
        }),
      });

      if (!aiResponse.ok) {
        const status = aiResponse.status;
        const errText = await aiResponse.text();
        console.error("AI gateway error:", status, errText);
        if (status === 429) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ error: "AI service error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const aiData = await aiResponse.json();
      const questionText = aiData.choices?.[0]?.message?.content?.trim();

      if (!questionText) {
        return new Response(JSON.stringify({ error: "Failed to generate question" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const nextOrder = (existingQuestions?.length || 0) + 1;

      const { data: question, error: insertError } = await supabase
        .from("interview_questions")
        .insert({
          session_id,
          question_text: questionText,
          order_in_session: nextOrder,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Insert question error:", insertError);
        return new Response(JSON.stringify({ error: "Failed to save question" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ question }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "evaluate_answer") {
      const { question_id, answer_text, session_id } = params;

      if (!question_id || !answer_text || !session_id) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Verify session ownership
      const { data: session } = await supabase
        .from("interview_sessions")
        .select("role, level, technology")
        .eq("id", session_id)
        .eq("user_id", userId)
        .single();

      if (!session) {
        return new Response(JSON.stringify({ error: "Session not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get the question
      const { data: question } = await supabase
        .from("interview_questions")
        .select("question_text")
        .eq("id", question_id)
        .eq("session_id", session_id)
        .single();

      if (!question) {
        return new Response(JSON.stringify({ error: "Question not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const prompt = `You are a technical interviewer evaluating an answer for a ${session.role} position at ${session.level} level, focusing on ${session.technology}.

Question: ${question.question_text}

Candidate's Answer: ${answer_text}

Evaluate the answer and provide:
1. A score from 0 to 10
2. Constructive feedback explaining why you gave that score and how the answer could be improved

Respond in this exact JSON format:
{"score": <number>, "feedback": "<string>"}`;

      console.log("Evaluating answer for question:", question_id);

      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: "You are a professional technical interviewer. Always respond in valid JSON format." },
            { role: "user", content: prompt },
          ],
        }),
      });

      if (!aiResponse.ok) {
        const status = aiResponse.status;
        const errText = await aiResponse.text();
        console.error("AI gateway error:", status, errText);
        if (status === 429) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ error: "AI service error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const aiData = await aiResponse.json();
      const rawContent = aiData.choices?.[0]?.message?.content?.trim() || "";

      let score = 5;
      let feedback = "Unable to parse evaluation.";

      try {
        // Try to extract JSON from the response (handle markdown code blocks)
        const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          score = Math.max(0, Math.min(10, parseInt(parsed.score) || 5));
          feedback = parsed.feedback || feedback;
        }
      } catch (e) {
        console.error("Failed to parse AI evaluation:", e, rawContent);
        feedback = rawContent || feedback;
      }

      // Save the answer
      const { data: answer, error: insertError } = await supabase
        .from("user_answers")
        .insert({
          question_id,
          session_id,
          answer_text,
          score,
          feedback,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Insert answer error:", insertError);
        return new Response(JSON.stringify({ error: "Failed to save answer" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ answer }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Edge function error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
