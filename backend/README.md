# Poems App - Backend

Backend API untuk aplikasi platform puisi/creative writing menggunakan Node.js, Express, TypeScript, dan Supabase.

## 🚀 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth

## 📋 Prerequisites

- Node.js (v18 atau lebih baru)
- npm atau yarn
- Supabase account dan project

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. Buat file `.env` di root folder `backend`:
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

3. Pastikan database Supabase sudah setup sesuai dengan schema yang ditentukan:
   - `profiles`
   - `poems`
   - `poem_likes`
   - `poem_views`
   - `poem_comments`
   - `follows`
   - `analytics_daily`

## 🏃 Running

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Production
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Poems
- `GET /api/poems` - Get semua puisi (dengan query params: limit, offset, author_id, is_published, order_by, order)
- `GET /api/poems/:id` - Get puisi by ID
- `POST /api/poems` - Create puisi baru (auth required)
- `PUT /api/poems/:id` - Update puisi (auth required, owner only)
- `DELETE /api/poems/:id` - Delete puisi (auth required, owner only)

### Profiles
- `GET /api/profiles/username/:username` - Get profile by username
- `GET /api/profiles/me` - Get current user profile (auth required)
- `PUT /api/profiles/me` - Update current user profile (auth required)

### Interactions
- `POST /api/interactions/poems/:id/view` - Record view untuk puisi
- `POST /api/interactions/poems/:id/like` - Like/Unlike puisi (auth required)
- `GET /api/interactions/poems/:id/comments` - Get comments untuk puisi
- `POST /api/interactions/poems/:id/comments` - Create comment (auth required)
- `DELETE /api/interactions/comments/:id` - Delete comment (auth required, owner only)

### Follows
- `POST /api/follows/:id` - Follow/Unfollow user (auth required)
- `GET /api/follows/:id/followers` - Get followers untuk user
- `GET /api/follows/:id/following` - Get following untuk user

### Search
- `GET /api/search?q=query&type=all|poems|users&limit=20&offset=0` - Search poems dan users

### Analytics
- `GET /api/analytics/poems/:id?days=30` - Get analytics untuk puisi (auth required, owner only)
- `POST /api/analytics/update-daily` - Update daily analytics (untuk cron job)

## 🔐 Authentication

API menggunakan JWT token dari Supabase Auth. Untuk protected endpoints, kirim token di header:
```
Authorization: Bearer <token>
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── supabase.ts          # Supabase client configuration
│   ├── controllers/             # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── poems.controller.ts
│   │   ├── profiles.controller.ts
│   │   ├── interactions.controller.ts
│   │   ├── follows.controller.ts
│   │   ├── search.controller.ts
│   │   └── analytics.controller.ts
│   ├── middleware/
│   │   ├── auth.ts              # Authentication middleware
│   │   ├── validation.ts        # Request validation
│   │   └── errorHandler.ts      # Error handling
│   ├── routes/                  # API routes
│   │   ├── auth.routes.ts
│   │   ├── poems.routes.ts
│   │   ├── profiles.routes.ts
│   │   ├── interactions.routes.ts
│   │   ├── follows.routes.ts
│   │   ├── search.routes.ts
│   │   └── analytics.routes.ts
│   ├── types/                   # TypeScript types
│   │   ├── database.ts
│   │   └── express.d.ts
│   ├── utils/
│   │   └── validators.ts        # Zod validation schemas
│   ├── app.ts                   # Express app setup
│   └── server.ts                # Server entry point
├── .env                         # Environment variables (create this)
├── .gitignore
├── nodemon.json
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `PORT` | Server port | No (default: 3000) |
| `NODE_ENV` | Environment (development/production) | No |
| `CORS_ORIGIN` | CORS origin for frontend | No (default: http://localhost:5173) |

## ⚠️ Important Notes

1. **Service Role Key**: Backend menggunakan Supabase Service Role Key untuk bypass RLS (Row Level Security). Simpan key ini dengan aman dan jangan expose ke frontend.

2. **Database Schema**: Jangan ubah struktur tabel atau kolom di database. Semua endpoint mengikuti schema final yang sudah ditentukan.

3. **RLS**: RLS di Supabase **disabled sementara** untuk development. Pastikan untuk enable RLS di production dengan policy yang sesuai.

## 🐛 Troubleshooting

- Pastikan `.env` file sudah dibuat dengan semua required variables
- Pastikan Supabase project sudah setup dengan database schema yang benar
- Check console untuk error messages
- Pastikan port 3000 tidak digunakan oleh aplikasi lain

## 📝 License

ISC
