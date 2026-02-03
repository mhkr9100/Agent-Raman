
import { GoogleGenerativeAI } from "@google/generative-ai";

const getGoogleAI = () => new GoogleGenerativeAI(import.meta.env.VITE_GOOGLE_AI_API_KEY || "");

export const executeToolBackend = async (toolCall: any): Promise<any> => {
    const ai = getGoogleAI();
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

    try {
        if (toolCall.name === 'executeSearch') {
            const prompt = `Perform a comprehensive search for: ${toolCall.args.query}. Return a concise summary with relevant links.`;
            const result = await model.generateContent(prompt);
            return result.response.text();
        }
        if (toolCall.name === 'executeMapsLookup') {
            const prompt = `Lookup geospatial data for: ${toolCall.args.placeType} in ${toolCall.args.location}. Return key addresses and business highlights.`;
            const result = await model.generateContent(prompt);
            return result.response.text();
        }
    } catch (e: any) {
        return `Tool Error: ${e.message}`;
    }
    return "Directive Resolved.";
};
