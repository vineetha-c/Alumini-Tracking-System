# Alumni Tracking System

## Overview

A full-stack alumni tracking web application for colleges/universities. Allows alumni to register, manage profiles, and admins to track, filter, and analyze alumni data.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/alumni-tracker)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend libraries**: React Query, React Hook Form, Recharts, Framer Motion, Lucide React

## Features

### Alumni (Student) Side
- Register with full profile: name, email, passout year, degree, department, skills, current status
- Login and manage own profile
- Update profile anytime

### Admin Side
- Login with admin@college.edu / admin123
- View all alumni in a filterable/searchable table
- Filter by department, batch year, skill, status (placed/studying/other)
- Dashboard with charts: department breakdown, batch breakdown, top skills
- Stats overview: total, placed, studying, other counts
- Click alumni to see full profile details

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── alumni-tracker/     # React + Vite frontend (previewPath: /)
│   └── api-server/         # Express API server
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

### alumni table
- id, name, email, password_hash, passout_year, degree, department, skills, current_status
- company, job_role, higher_studies_institution, linkedin_url, phone_number
- created_at, updated_at

### admins table
- id, name, email, password_hash, created_at

## API Endpoints

- `POST /api/alumni/register` — Register new alumni
- `POST /api/alumni/login` — Alumni login
- `GET /api/alumni/me?alumniId=X` — Get own profile
- `PUT /api/alumni/me/update` — Update own profile
- `POST /api/admin/login` — Admin login (admin@college.edu / admin123)
- `GET /api/admin/alumni` — List alumni (filters: department, batch, skill, status, search)
- `GET /api/admin/alumni/:id` — Get specific alumni
- `GET /api/admin/stats` — Dashboard statistics
- `GET /api/admin/departments` — List departments
- `GET /api/admin/batches` — List batches/years
- `GET /api/admin/skills` — List all skills

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. Always typecheck from root:
- `pnpm run typecheck`

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

Push DB schema: `pnpm --filter @workspace/db run push`
