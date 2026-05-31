require("dotenv").config();

const express = require("express");
const { serve } = require("inngest/express");
const { inngest } = require("./inngest/client");
const { processTranscript } = require("./inngest/functions");

const healthRouter = require("./routes/health");
const transcriptsRouter = require("./routes/transcripts");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
app.use("/", healthRouter);
app.use("/", transcriptsRouter);

// Inngest handler — this is the endpoint Inngest calls to run functions
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [processTranscript],
  })
);

// Simple error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`prospectSim server running on http://localhost:${PORT}`);
  console.log(`Inngest handler ready at http://localhost:${PORT}/api/inngest`);
});
