// provider/eden.tsx
import { treaty } from "@elysiajs/eden";
import type { App } from "cineclue-backend/app";

export const edenContext = treaty<App>(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
    fetcher: (url, init) => {
        return fetch(url, {
            ...init,
            credentials: 'include', // Ensures cookies are sent with requests
        })
    }
})