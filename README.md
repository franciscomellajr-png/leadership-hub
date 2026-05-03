# Leadership Hub App

A simple internal leadership execution app for:
- Opening and closing checklists
- Task ownership and assignments
- Recruiting tracker
- Operations calendar
- Daily leadership recaps

## What this uses

- React + Vite
- Supabase database + login
- Vercel for free hosting

## Setup

### 1. Create Supabase project
Go to Supabase and create a new project.

### 2. Run the database SQL
Open Supabase > SQL Editor.
Paste everything from `supabase-schema.sql`.
Run it.

### 3. Get your Supabase keys
In Supabase:
Project Settings > API

Copy:
- Project URL
- anon public key

### 4. Create local env file
Copy `.env.example` and rename it to `.env`.

Fill in:

```bash
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 5. Install and run

```bash
npm install
npm run dev
```

### 6. Deploy to Vercel

Upload/push this project to GitHub, then import it into Vercel.

In Vercel, add environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Vite requires client-side env vars to start with `VITE_`.

## Important

This is an MVP. It is functional, but you should test it with your leadership team before adding heavier features like role permissions, notifications, file uploads, or automated reports.
