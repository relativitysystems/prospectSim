const { inngest } = require("./client");
const { supabase } = require("../services/supabase");
const { analyzeTranscript } = require("../services/openai");
const { saveAnalysis } = require("../services/supabase");

const processTranscript = inngest.createFunction(
  { id: "process-transcript", triggers: [{ event: "transcript/created" }] },
  async ({ event, step }) => {
    const { transcript_id } = event.data;

    // Fetch the raw transcript text from Supabase
    const transcript = await step.run("fetch-transcript", async () => {
      const { data, error } = await supabase
        .from("transcripts")
        .select("raw_text")
        .eq("id", transcript_id)
        .single();

      if (error) throw error;
      return data;
    });

    // Send transcript to OpenAI for analysis
    const analysis = await step.run("analyze-with-ai", async () => {
      return analyzeTranscript(transcript.raw_text);
    });

    // Store the analysis result in Supabase
    await step.run("save-analysis", async () => {
      return saveAnalysis(transcript_id, {
        summary: analysis.summary,
        investor_questions: analysis.investor_questions,
        objections: analysis.objections,
        buying_signals: analysis.buying_signals,
        risk_concerns: analysis.risk_concerns,
        interest_score: analysis.interest_score,
      });
    });

    return { transcript_id, interest_score: analysis.interest_score };
  }
);

module.exports = { processTranscript };
