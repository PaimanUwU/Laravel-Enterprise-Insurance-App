# Alpha-Tech

Monorepo for the Alpha-Tech applications.

## Structure

| Directory      | Description                                            |
| -------------- | ------------------------------------------------------ |
| `Laravel-App/` | Laravel + Inertia/React application (PHP backend).     |
| `Vite-App/`    | Placeholder for the upcoming standalone Vite/React app. |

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
