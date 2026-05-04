import { geminiService } from "./tmdb/gemini/gemini.service";

async function main() {
    console.log("========== GENERATING HINTS FOR THE SHAWSHANK REDEMPTION ==========\n");

    const hints = await geminiService.generateHints(
        "The Shawshank Redemption",
        1994,
        ["Drama", "Crime"],
        "movie"
    );

    for (const hint of hints) {
        console.log(`Hint ${hint.hintNumber}: ${hint.content}`);
    }
}

main().catch(console.error);
