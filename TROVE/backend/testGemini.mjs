import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

console.log("Starting Gemini test...");

console.log("API key loaded:", !!process.env.GEMINI_API_KEY);
console.log("Model:", process.env.GEMINI_MODEL);

try {
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    console.log("Sending request to Gemini...");

    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL,
        contents: "Reply with Gemini is working."
    });

    console.log("Response:", response.text);

} catch (error) {
    console.error("ERROR:", error.message);
}