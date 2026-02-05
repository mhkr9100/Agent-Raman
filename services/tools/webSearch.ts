// services/tools/webSearch.ts - DuckDuckGo Web Search Tool
import { ToolResult } from '../toolRegistry';

/**
 * Search the web using DuckDuckGo Instant Answer API
 * This is a real, working web search implementation
 */
export async function webSearch(query: string): Promise<ToolResult> {
    try {
        // Use DuckDuckGo Instant Answer API (no API key required)
        const encodedQuery = encodeURIComponent(query);
        const response = await fetch(
            `https://api.duckduckgo.com/?q=${encodedQuery}&format=json&no_html=1&skip_disambig=1`
        );

        if (!response.ok) {
            return {
                success: false,
                output: '',
                error: `Search failed: ${response.status} ${response.statusText}`
            };
        }

        const data = await response.json();

        // Build search results from DuckDuckGo response
        const results: string[] = [];

        // Abstract (main answer)
        if (data.Abstract) {
            results.push(`📄 ${data.AbstractSource}: ${data.Abstract}`);
        }

        // Answer (instant answer)
        if (data.Answer) {
            results.push(`💡 Answer: ${data.Answer}`);
        }

        // Related topics (top 5)
        if (data.RelatedTopics && Array.isArray(data.RelatedTopics)) {
            const topics = data.RelatedTopics
                .filter((t: any) => t.Text && !t.Topics) // Skip sub-categories
                .slice(0, 5)
                .map((t: any) => `• ${t.Text}`);

            if (topics.length > 0) {
                results.push(`\n📌 Related:\n${topics.join('\n')}`);
            }
        }

        // Infobox (structured data)
        if (data.Infobox?.content) {
            const info = data.Infobox.content
                .slice(0, 4)
                .map((i: any) => `${i.label}: ${i.value}`)
                .join('\n');
            results.push(`\n📊 Info:\n${info}`);
        }

        if (results.length === 0) {
            return {
                success: true,
                output: `No direct results for "${query}". Try a more specific query or use url_fetch to access a specific website.`,
                data: { query, results: [] }
            };
        }

        return {
            success: true,
            output: results.join('\n'),
            data: { query, abstract: data.Abstract, answer: data.Answer }
        };

    } catch (error) {
        return {
            success: false,
            output: '',
            error: error instanceof Error ? error.message : 'Web search failed'
        };
    }
}
