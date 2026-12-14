# Alpha-Tech

Monorepo for the Alpha-Tech applications.

## Structure

| Directory      | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| `Laravel-App/` | Laravel + Inertia/React application (PHP backend).                |
| `Vite-App/`    | Standalone Vite + React build of the frontend (no backend needed). |

## Working with an app

Each app is self-contained. Run commands from inside the app directory:

```bash
cd Laravel-App
composer install
npm install
php artisan serve
npm run dev
```

Do not run Laravel/Vite commands from the repo root; the root only holds
repository-level files (this README and `.gitignore`).

## Standalone frontend (`Vite-App`)

`Vite-App` contains the same React pages/components as `Laravel-App`, running on
plain Vite with client-side routing. There is no PHP backend: a small Inertia
compatibility layer (`src/inertia/index.tsx`) provides `Link`, `usePage`,
`router`, `useForm`, `Form`, etc., and every screen is fed from a static
snapshot of page props (`src/fixtures.json`).

```bash
cd Vite-App
npm install
npm run dev
```

Build a production bundle with `npm run build` and type-check with
`npm run typecheck`.
