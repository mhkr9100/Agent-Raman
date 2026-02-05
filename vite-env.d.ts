/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_GEMINI_PRISM_API_KEY: string;
    readonly VITE_GEMINI_AGENTS_API_KEY: string;
    readonly VITE_LOCAL_AI_ENDPOINT: string;
    readonly VITE_GOOGLE_AI_API_KEY: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
