async function askAI(parts) {
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + process.env.GEMINI_API_KEY,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts }] })
    }
  );
  const data = await r.json();
  if (!r.ok) throw new Error(data.error?.message || "AI error");
  return data.candidates[0].content.parts.map(p => p.text || "").join("");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { image, mime, question, lang } = req.body;
    const parts = [];
    if (image) parts.push({ inline_data: { mime_type: mime || "image/jpeg", data: image } });

    const prompt = `Nta ostad dyal Maths, Physique, Chimie w SVT.
Jawb b ${lang || "Darija b l7orof l3arabiya"}.
9ra tamrin mzyan men photo ila kayna, w 7ello étape b étape.
Kteb les formules b LaTeX: $...$ w $$...$$
Bda b "Chno 3ndna", men be3d "L7al", w salé b "Ljawabe l akhiri" dakhel cadre.
Soual dyal user: ${question || "7ell had tamrin"}`;

    parts.push({ text: prompt });
    const first = await askAI(parts);

    const checkParts = [];
    if (image) checkParts.push({ inline_data: { mime_type: mime || "image/jpeg", data: image } });
    checkParts.push({ text: `Vérifier had l7al m3a tamrin. Salla7 ay ghalat f l9raya wla l7isab wla les formules.
Rja3 ghir b l7al lmsalla7 kamel, b nafs logha w LaTeX, bla ma tgoul chno salla7ti.

${first}` });

    const final = await askAI(checkParts);
    res.json({ answer: final });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
