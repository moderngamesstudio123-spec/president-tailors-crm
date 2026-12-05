# New President Tailors CRM — Vercel + Supabase Deploy Guide

## Step 1: Supabase Setup (Free 500MB DB + 1GB Voice Storage)
1. Go to https://supabase.com and create a **New Project**.
2. Go to **Project Settings → Database → Connect** and copy:
   - **Transaction Pooler** URL → `DATABASE_URL` (append `?pgbouncer=true` if not present)
   - **Session / Direct** URL → `DIRECT_URL`
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`
4. Push database tables once from your PC:
   ```powershell
   cd "e:\Games New\Tailor"
   # Put DATABASE_URL & DIRECT_URL into .env first, then run:
   npx prisma db push
   ```

## Step 2: Push Code to GitHub
1. Create a new repository on https://github.com (e.g. `president-tailors-crm`).
2. Run in PowerShell:
   ```powershell
   cd "e:\Games New\Tailor"
   git remote add origin https://github.com/<YOUR-USERNAME>/president-tailors-crm.git
   git branch -M main
   git push -u origin main
   ```

## Step 3: Deploy on Vercel (₹0 / Year)
1. Go to https://vercel.com → **Add New Project** → Import `president-tailors-crm`.
2. Add **Environment Variables** (from `.env.example`):
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `TAILOR_USER` (e.g. `admin`)
   - `TAILOR_PASSWORD` (e.g. your strong PIN/password)
   - `AUTH_SECRET` (any long random string)
3. Click **Deploy** — your Tailor CRM will be live in ~1 minute!
