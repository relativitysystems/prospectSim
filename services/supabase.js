const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function saveTranscript({ title, call_date, source, raw_text }) {
  const { data, error } = await supabase
    .from("transcripts")
    .insert({ title, call_date, source, raw_text })
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function saveAnalysis(transcript_id, analysis) {
  const { data, error } = await supabase
    .from("transcript_analyses")
    .insert({ transcript_id, ...analysis })
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function getTranscriptById(id) {
  const { data, error } = await supabase
    .from("transcripts")
    .select("*, transcript_analyses(*)")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

module.exports = { supabase, saveTranscript, saveAnalysis, getTranscriptById };
