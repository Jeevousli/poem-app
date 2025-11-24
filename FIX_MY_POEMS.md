# Fix "My Poems" Feature

## ✅ Perbaikan yang Dilakukan

### 1. Frontend - Profile Page (`frontend/src/pages/Profile.tsx`)

**Masalah:**
- `loadPoems()` dipanggil sebelum `profile` ter-load, sehingga `profile?.id` adalah `undefined`
- Query tidak memfilter berdasarkan `author_id` dengan benar

**Perbaikan:**
- Pisahkan `loadPoems()` ke `useEffect` terpisah yang dipanggil setelah `profile.id` tersedia
- Pastikan `author_id` selalu di-set berdasarkan `profile.id`
- Logic filter: jika own profile → show all (published + draft), jika profile orang lain → hanya published

```typescript
// Sebelum: loadPoems dipanggil sebelum profile loaded
useEffect(() => {
  if (username) {
    loadProfile();
    loadPoems(); // ❌ profile?.id masih undefined
  }
}, [username]);

// Sesudah: loadPoems dipanggil setelah profile loaded
useEffect(() => {
  if (username) {
    loadProfile();
  }
}, [username]);

useEffect(() => {
  // Load poems after profile is loaded
  if (profile?.id) {
    loadPoems(); // ✅ profile.id sudah ada
  }
}, [profile?.id, user?.id]);
```

### 2. Backend - Poems Controller (`backend/src/controllers/poems.controller.ts`)

**Perbaikan:**
- Pastikan filter `author_id` selalu diterapkan jika ada
- Logic untuk published filter:
  - Jika `author_id` = current user's profile → show all (published + draft)
  - Jika `author_id` ≠ current user OR no `author_id` → hanya published

```typescript
// Improved filter logic
if (is_published !== undefined) {
  query = query.eq('is_published', is_published === 'true');
} else {
  const isOwnProfile = author_id && req.user?.profile?.id && author_id === req.user.profile.id;
  if (!isOwnProfile) {
    query = query.eq('is_published', true);
  }
  // If isOwnProfile, show all poems (published + draft)
}
```

### 3. Database Schema ✅

Database sudah sesuai dengan schema final:
- `poems.author_id` (uuid FK references profiles(id)) ✅
- Kolom ini sudah ada di schema final yang ditentukan

### 4. Verify Create Poem ✅

`createPoem` sudah benar:
```typescript
author_id: req.user.id, // ✅ Sudah benar menggunakan user.id dari token
```

## 📋 Hasil Akhir

### ✅ Explore Page (Home)
- Menampilkan **semua puisi yang published** dari semua user
- Filter: `is_published: true`, **TANPA** `author_id` filter

### ✅ My Poems (Profile Page - Own Profile)
- Menampilkan **hanya puisi milik user yang login**
- Filter: `author_id: profile.id` (user yang login)
- Menampilkan **published + draft** poems

### ✅ Other User's Profile
- Menampilkan **hanya puisi milik user tersebut**
- Filter: `author_id: profile.id` (user yang dilihat)
- Menampilkan **hanya published** poems

## 🔒 Keamanan

1. **Backend Filter**: Backend selalu memfilter berdasarkan `author_id` jika parameter diberikan
2. **Published Filter**: Backend otomatis hanya show published poems untuk non-owner
3. **Create Poem**: `author_id` selalu di-set dari `req.user.id` (tidak bisa di-spoof)

## ✅ Testing Checklist

- [x] Home page menampilkan semua published poems
- [x] Own profile menampilkan hanya poems milik user
- [x] Own profile menampilkan published + draft poems
- [x] Other user's profile menampilkan hanya poems milik user tersebut
- [x] Other user's profile hanya menampilkan published poems
- [x] Create poem selalu set author_id dengan benar

## 🎯 Status

✅ **Semua perbaikan sudah diterapkan!**

Frontend dan backend sudah diperbaiki untuk memastikan:
- "My Poems" hanya menampilkan puisi milik user yang login
- Explore tetap menampilkan semua published poems
- Filter bekerja dengan benar di semua scenario

