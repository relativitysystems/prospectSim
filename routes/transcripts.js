const { Router } = require("express");
const { inngest } = require("../inngest/client");
const { saveTranscript, getTranscriptById } = require("../services/supabase");

const router = Router();

// POST /transcripts - ingest a new investor call transcript
router.post("/transcripts", async (req, res) => {
  const { title, call_date, source, raw_text } = req.body;

  if (!raw_text) {
    return res.status(400).json({ error: "raw_text is required" });
  }
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }

  const transcript = await saveTranscript({ title, call_date, source, raw_text });

  await inngest.send({
    name: "transcript/created",
    data: { transcript_id: transcript.id },
  });

  res.status(201).json({
    message: "Transcript saved. Analysis queued.",
    transcript_id: transcript.id,
  });
});

// GET /transcripts/:id - fetch a transcript with its analysis
router.get("/transcripts/:id", async (req, res) => {
  const transcript = await getTranscriptById(req.params.id);
  res.json(transcript);
});

module.exports = router;
