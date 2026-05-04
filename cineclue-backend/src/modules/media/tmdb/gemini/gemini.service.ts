import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

export interface GeneratedHint {
    hintNumber: number;
    content: string;
}

export abstract class geminiService {
    static async generateHints(
        title: string,
        year: number,
        genres: string[],
        type: "movie" | "show"
    ): Promise<GeneratedHint[]> {
        const prompt = `
You are an expert quizmaster for "Cineclue." Your goal is to generate 5 progressive hints for the ${type} "${title}" (${year}, genres: ${genres.join(", ")}). 

The hints must follow a "Difficulty Funnel": Hint 1 is the hardest, and Hint 5 is a "dead giveaway" for someone who has seen the ${type}.

Rules:
- Hint 1 (The Vibe): Describe the era and the unique visual or emotional atmosphere (e.g., "A gritty, rain-soaked neon dystopia from the early 80s").
- Hint 2 (The Hook): Describe the central conflict or the "What if?" premise without using names (e.g., "What if a theme park full of prehistoric creatures went horribly wrong?").
- Hint 3 (The Iconography): Mention a specific, famous object, piece of clothing, or recurring visual symbol associated with this ${type}.
- Hint 4 (The Setting/Character): Describe a famous location or the specific occupation/quirk of the protagonist (e.g., "A high-school chemistry teacher turns into a regional kingpin").
- Hint 5 (The "Aha!" Moment): Describe a globally iconic scene or a famous (paraphrased) quote that is synonymous with the title.

Constraints:
- NEVER mention the title or any part of the title.
- NEVER mention the names of actors, actresses, or directors.
- Each hint must be a single, punchy sentence.
- Ensure Hint 5 makes the answer obvious to a fan.

Return ONLY a valid JSON array:
[
  { "hintNumber": 1, "content": "..." },
  { "hintNumber": 2, "content": "..." },
  { "hintNumber": 3, "content": "..." },
  { "hintNumber": 4, "content": "..." },
  { "hintNumber": 5, "content": "..." }
]`;
        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();

        // strip markdown code blocks if Gemini wraps the response
        const cleaned = text.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();

        const hints = JSON.parse(cleaned) as GeneratedHint[];

        if (!Array.isArray(hints) || hints.length !== 5) {
            throw new Error("Gemini returned invalid hints format");
        }

        return hints;
    }
}
