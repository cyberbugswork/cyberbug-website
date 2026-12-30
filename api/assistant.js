// Vercel serverless endpoint. Keep OPENAI_API_KEY in Vercel Environment Variables.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: "AI assistant is not configured yet." });
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 1000) {
    return res.status(400).json({ error: "Please send a message up to 1000 characters." });
  }
  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-6-luna",
        instructions: "You are the friendly website assistant for Cyber Bugs, a digital services studio. Services: full-stack web development, responsive websites and web apps, Figma UI/UX, Canva and graphic design, CV/resume and document design, PowerPoint presentations, typing and document formatting, IT support and troubleshooting, website maintenance and bug fixing, AI image generation and AI video generation. Contact: WhatsApp the WhatsApp button on the website, email cyberbugs.work@gmail.com. Answer warmly and concisely. Help visitors understand services and prepare a project enquiry. Do not invent prices, delivery guarantees, client reviews, portfolio results, certifications or business claims. For quotes, ask them to contact the team with requirements. Never request passwords, payment card details or sensitive personal information. You are an automated assistant, not a human employee.",
        input: message,
        max_output_tokens: 260
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error:", data.error?.type || upstream.status);
      return res.status(502).json({ error: "AI response unavailable right now." });
    }
    const reply = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text)
      .join("\n")
      .trim();
    if (!reply) return res.status(502).json({ error: "The assistant returned an empty response." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Assistant request failed:", error.message);
    return res.status(500).json({ error: "Unable to reach the assistant right now." });
  }
};
