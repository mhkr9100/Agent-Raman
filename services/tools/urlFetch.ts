// services/tools/urlFetch.ts - URL Fetch and Parse Tool
import { ToolResult } from '../toolRegistry';

/**
 * Fetch a URL and extract readable text content
 * Strips HTML tags and returns plain text
 */
export async function urlFetch(url: string): Promise<ToolResult> {
    try {
        // Validate URL format
        let validUrl: URL;
        try {
            validUrl = new URL(url);
        } catch {
            return {
                success: false,
                output: '',
                error: `Invalid URL format: ${url}`
            };
        }

        // Only allow http/https
        if (!['http:', 'https:'].includes(validUrl.protocol)) {
            return {
                success: false,
                output: '',
                error: `Unsupported protocol: ${validUrl.protocol}`
            };
        }

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; ScatterAI/1.0; +https://scatter.ai)',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8'
            },
            signal: AbortSignal.timeout(10000) // 10 second timeout
        });

        if (!response.ok) {
            return {
                success: false,
                output: '',
                error: `Failed to fetch: ${response.status} ${response.statusText}`
            };
        }

        const contentType = response.headers.get('content-type') || '';
        const html = await response.text();

        // Extract text content from HTML
        let text = html;

        // Remove script and style tags first
        text = text.replace(/<script[\s\S]*?<\/script>/gi, '');
        text = text.replace(/<style[\s\S]*?<\/style>/gi, '');
        text = text.replace(/<noscript[\s\S]*?<\/noscript>/gi, '');

        // Extract title
        const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
        const title = titleMatch ? titleMatch[1].trim() : '';

        // Extract meta description
        const descMatch = text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
        const description = descMatch ? descMatch[1].trim() : '';

        // Extract main content (prefer article, main, or body)
        const articleMatch = text.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
        const mainMatch = text.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
        const bodyMatch = text.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

        let content = articleMatch?.[1] || mainMatch?.[1] || bodyMatch?.[1] || text;

        // Strip remaining HTML tags
        content = content.replace(/<[^>]+>/g, ' ');

        // Clean up whitespace
        content = content
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/\s+/g, ' ')
            .trim();

        // Truncate to reasonable size (first 3000 chars)
        if (content.length > 3000) {
            content = content.slice(0, 3000) + '... [truncated]';
        }

        const output = [
            title ? `📰 **${title}**` : '',
            description ? `\n${description}\n` : '',
            `\n📄 Content:\n${content}`
        ].filter(Boolean).join('');

        return {
            success: true,
            output,
            data: { url, title, description, contentLength: content.length }
        };

    } catch (error) {
        return {
            success: false,
            output: '',
            error: error instanceof Error ? error.message : 'URL fetch failed'
        };
    }
}
