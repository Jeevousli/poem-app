# Supabase Storage Setup Guide

Untuk fitur upload gambar (avatar & cover), Anda perlu setup Supabase Storage buckets.

## 📋 Langkah Setup

### 1. Create Storage Buckets

1. Buka **Supabase Dashboard** → Project Anda
2. Buka **Storage** di sidebar kiri
3. Klik **"Create a new bucket"**

#### Bucket 1: `avatars`
- **Name**: `avatars`
- **Public bucket**: ✅ **YES** (agar gambar bisa diakses publik)
- **File size limit**: 5 MB (atau sesuai kebutuhan)
- **Allowed MIME types**: `image/jpeg, image/png, image/webp, image/gif`

#### Bucket 2: `covers`
- **Name**: `covers`
- **Public bucket**: ✅ **YES** (agar gambar bisa diakses publik)
- **File size limit**: 5 MB (atau sesuai kebutuhan)
- **Allowed MIME types**: `image/jpeg, image/png, image/webp, image/gif`

### 2. Storage Policies (RLS)

Setelah buckets dibuat, setup RLS policies:

#### Untuk Bucket `avatars`:

**Policy 1: Allow public read**
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');
```

**Policy 2: Allow authenticated upload (only own files)**
```sql
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

**Policy 3: Allow authenticated update (only own files)**
```sql
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

**Policy 4: Allow authenticated delete (only own files)**
```sql
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

#### Untuk Bucket `covers`:

**Policy 1: Public read**
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'covers');
```

**Policy 2: Allow authenticated upload**
```sql
CREATE POLICY "Authenticated users can upload covers"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'covers');
```

**Policy 3: Allow authenticated update**
```sql
CREATE POLICY "Authenticated users can update covers"
ON storage.objects FOR UPDATE
USING (bucket_id = 'covers');
```

**Policy 4: Allow authenticated delete**
```sql
CREATE POLICY "Authenticated users can delete covers"
ON storage.objects FOR DELETE
USING (bucket_id = 'covers');
```

**Note**: Karena backend menggunakan **service role key**, RLS policies di atas hanya berlaku untuk direct client access. Backend akan bypass RLS dengan service role.

### 3. Verify Setup

Setelah setup, test dengan:
1. Jalankan backend: `npm run dev`
2. Test upload endpoint dengan Postman/Thunder Client
3. Atau test melalui frontend

### 4. Troubleshooting

- **Error: "Bucket not found"**: Pastikan bucket name persis `avatars` dan `covers` (case-sensitive)
- **Error: "Permission denied"**: Check Storage policies atau service role key
- **Error: "File too large"**: Check file size limit di bucket settings

---

## ✅ Setup Selesai!

Setelah buckets dibuat dan policies di-setup, fitur upload gambar sudah siap digunakan! 🎉

