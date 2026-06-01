const http = require("http");

const body = JSON.stringify({
  title: "Series A Call — Test Investor",
  call_date: "2026-06-01",
  source: "Zoom",
  raw_text: `
    Founder: Thanks for taking the time today. We're building an AI-powered sales simulation platform.
    Investor: Interesting. What's your current ARR?
    Founder: We're pre-revenue but have 12 LOIs signed.
    Investor: Hmm, LOIs aren't revenue. What's the conversion rate from LOI to paying customer historically?
    Founder: We haven't closed the first paid deal yet, but we expect to by end of Q3.
    Investor: That's a red flag for me. I typically don't invest pre-revenue at your stage. What's your burn rate?
    Founder: We're burning about $40k a month with an 8-month runway.
    Investor: Tight. Who else is in the round?
    Founder: We're in conversations with two other funds. One has strong conviction.
    Investor: What's the check size you're looking for from us?
    Founder: We're raising $1.5M total, looking for a $500k anchor.
    Investor: The market is interesting — AI sales tools are hot right now. Send me your data room and I'll loop in my partner.
    Founder: Absolutely, I'll send that over today.
    Investor: One more thing — what's your moat? Anyone can slap GPT-4 on a sales call.
    Founder: Our moat is proprietary training data from real investor calls and a fine-tuned scoring model.
    Investor: That's more compelling. Let's reconnect in two weeks.
  `,
});

const options = {
  hostname: "localhost",
  port: 3000,
  path: "/transcripts",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
  },
};

const req = http.request(options, (res) => {
  let data = "";
  res.on("data", (chunk) => (data += chunk));
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    console.log("Response:", JSON.parse(data));
    console.log("\nCheck http://localhost:8288 to watch the Inngest function run.");
  });
});

req.on("error", (err) => console.error("Request failed:", err.message));
req.write(body);
req.end();
