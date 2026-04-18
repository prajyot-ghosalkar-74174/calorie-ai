# 🍽️ Calorie AI — Voice-First Indian Calorie Tracker

## Stack
- **Frontend**: React + Vite → Cloudflare Pages
- **Worker**: Cloudflare Workers (Whisper + Groq AI)
- **Backend**: Spring Boot → Render
- **DB**: Supabase Postgres
- **Auth**: Firebase Auth
- **Analytics**: PostHog

## Local Dev

```bash
# Web
cd apps/web && npm install && npm run dev

# Worker
cd apps/worker && npm install && npm run dev

# Backend
cd backend && ./mvnw spring-boot:run
