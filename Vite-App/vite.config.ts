import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

const src = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: [
            {
                find: /^@inertiajs\/react$/,
                replacement: fileURLToPath(
                    new URL('./src/inertia/index.tsx', import.meta.url),
                ),
            },
            {
                find: /^@inertiajs\/core$/,
                replacement: fileURLToPath(
                    new URL('./src/inertia/index.tsx', import.meta.url),
                ),
            },
            {
                find: /^@laravel\/passkeys\/react$/,
                replacement: fileURLToPath(
                    new URL('./src/stubs/passkeys-react.ts', import.meta.url),
                ),
            },
            { find: /^@\//, replacement: `${src}/` },
        ],
    },
    server: {
        port: 5173,
    },
});
