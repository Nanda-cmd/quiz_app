const API_KEY = "YOUR_API_KEY_HERE";

const API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

export async function fetchQuizQuestions(topic, num) {
  try {
    const prompt = `
Generate ${num} quiz questions on "${topic}".

Return ONLY JSON:
[
  {
    "question": "Question",
    "options": ["A","B","C","D"],
    "answer": "Correct option"
  }
]
`;

    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await res.json();

    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    return JSON.parse(text);

  } catch (e) {
    console.error(e);
    return [];
  }
}