module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const message = body && body.message;
  if (!message) return res.status(400).json({ error: "Message is required" });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY tidak ditemukan");
    return res.status(500).json({ error: "GROQ_API_KEY belum diatur di Vercel" });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          {
            role: "system",
            content: "Kamu adalah asisten AI untuk portofolio Atharana Emmeraldy Wibowo, pelajar SMK Muhammadiyah Kudus. Semua project dibuat dengan bantuan AI. Jawab singkat dan ramah tentang profil, sekolah, project, skill, dan kontak Atha. Email: athawb071@gmail.com, WA: 0852-9247-8010."
          },
          { role: "user", content: message }
        ],
        max_tokens: 300
      })
    });

    const raw = await response.text();
    console.log("Groq response status:", response.status);
    console.log("Groq response body:", raw);

    if (!response.ok) {
      return res.status(502).json({ error: "AI error", detail: raw });
    }

    const data = JSON.parse(raw);
    const reply = data.choices?.[0]?.message?.content || "Maaf, saya belum bisa menjawab.";
    return res.status(200).json({ reply });
  } catch (e) {
    console.error("Server error:", e);
    return res.status(500).json({ error: "Server error", detail: String(e) });
  }
};
