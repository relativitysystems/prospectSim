function buildTranscriptAnalysisPrompt(rawText) {
  return `You are an expert analyst reviewing investor call transcripts. Analyze the transcript below and return a JSON object with the following fields:

- summary (string): A 2-3 sentence summary of the call.
- investor_questions (array of strings): Specific questions the investor asked.
- objections (array of strings): Concerns or pushback the investor raised.
- buying_signals (array of strings): Positive signals that suggest investor interest.
- risk_concerns (array of strings): Risks or red flags the investor mentioned.
- interest_score (number 1-10): How interested this investor appears. 1 = not interested, 10 = very excited.

Return only valid JSON. No extra text outside the JSON object.

TRANSCRIPT:
"""
${rawText}
"""`;
}

module.exports = { buildTranscriptAnalysisPrompt };
