# Environment Variables Setup

File ini menjelaskan environment variables yang diperlukan untuk menjalankan backend.

## 📋 Cara Setup

1. **Copy file `.env.example` menjadi `.env`**:
   ```bash
   cp .env.example .env
   ```
   
   Atau buat file `.env` manual di folder `backend/`

2. **Isi semua variabel dengan nilai yang sesuai**

## 🔑 Environment Variables

### Required (Wajib)

#### `SUPABASE_URL`
- **Deskripsi**: URL project Supabase Anda
- **Cara dapatkan**: 
  1. Buka https://app.supabase.com
  2. Pilih project Anda
  3. Go to Settings > API
  4. Copy "Project URL"
- **Contoh**: `https://xxxxxxxxxxxxx.supabase.co`

#### `SUPABASE_SERVICE_ROLE_KEY`
- **Deskripsi**: Service Role Key dari Supabase (JANGAN expose ke frontend!)
- **Cara dapatkan**:
  1. Buka https://app.supabase.com
  2. Pilih project Anda
  3. Go to Settings > API
  4. Copy "service_role" key (bukan "anon" key!)
- **Contoh**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **⚠️ PENTING**: Key ini memiliki akses penuh ke database, jangan commit ke Git!

### Optional (Opsional)

#### `PORT`
- **Deskripsi**: Port yang digunakan untuk menjalankan server
- **Default**: `3000`
- **Contoh**: `3000` atau `5000`

#### `NODE_ENV`
- **Deskripsi**: Environment mode (development/production)
- **Default**: `development`
- **Contoh**: `development` atau `production`

#### `CORS_ORIGIN`
- **Deskripsi**: URL frontend React yang diizinkan mengakses API
- **Default**: `http://localhost:5173` (Vite default port)
- **Contoh**: 
  - Development: `http://localhost:5173`
  - Production: `https://yourdomain.com`

## 📝 Contoh File .env

```env
# Supabase Configuration
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4eHh4eHh4eHh4eHgiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNjQxMjM0NTY3LCJleHAiOjE5NTY4MTA1Njd9.xxxxxxxxxxxxx

# Server Configuration
PORT=3000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
```

## 🔒 Security Notes

1. **JANGAN commit file `.env` ke Git!**
   - File sudah ada di `.gitignore`
   - Gunakan `.env.example` sebagai template

2. **SUPABASE_SERVICE_ROLE_KEY sangat sensitif!**
   - Key ini bisa bypass Row Level Security (RLS)
   - Hanya gunakan di backend, JANGAN kirim ke frontend
   - Jangan share di public repository

3. **Untuk Production:**
   - Gunakan environment variables dari hosting platform (Vercel, Heroku, dll)
   - Set `NODE_ENV=production`
   - Update `CORS_ORIGIN` ke domain production

## ✅ Verifikasi Setup

Setelah setup `.env`, test dengan:

```bash
# Build project (akan error jika env variables missing)
npm run build

# Run development server
npm run dev

# Test health endpoint
curl http://localhost:3000/health
```

Jika server berjalan tanpa error, berarti environment variables sudah benar! ✅
