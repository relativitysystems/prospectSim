const OpenAI = require("openai");
const { buildTranscriptAnalysisPrompt } = require("../prompts/transcriptAnalysisPrompt");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function analyzeTranscript(rawText) {
  const prompt = buildTranscriptAnalysisPrompt(rawText);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.2,
  });

  const content = response.choices[0].message.content;
  return JSON.parse(content);
}

module.exports = { analyzeTranscript };
