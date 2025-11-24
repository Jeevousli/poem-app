# Poems App - Frontend

Frontend aplikasi platform puisi/creative writing menggunakan React, TypeScript, Tailwind CSS, dan React Router.

## 🚀 Tech Stack

- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS (Apple-style design)
- **Routing**: React Router v6
- **State Management**: Context API
- **Build Tool**: Vite

## 📋 Prerequisites

- Node.js (v18 atau lebih baru)
- npm atau yarn
- Backend API running di `http://localhost:3000` (atau set `VITE_API_URL`)

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. (Optional) Buat file `.env` di root folder `frontend` jika backend tidak di `http://localhost:3000`:
```env
VITE_API_URL=http://localhost:3000/api
```

## 🏃 Running

### Development
```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

### Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── Navbar.tsx       # Navigation bar
│   │   ├── PoemCard.tsx     # Poem card component
│   │   ├── PoemEditor.tsx   # Poem editor form
│   │   ├── ProfileHeader.tsx # Profile header with stats
│   │   ├── AnalyticsChart.tsx # Analytics visualization
│   │   ├── Loading.tsx      # Loading states
│   │   ├── Error.tsx        # Error display
│   │   └── ProtectedRoute.tsx # Route protection
│   ├── pages/               # Page components
│   │   ├── Login.tsx        # Login page
│   │   ├── Register.tsx     # Register page
│   │   ├── Home.tsx         # Home feed
│   │   ├── PoemDetail.tsx   # Poem detail page
│   │   ├── Profile.tsx      # User profile page
│   │   ├── Upload.tsx       # Create poem page
│   │   ├── Search.tsx       # Search page
│   │   └── Analytics.tsx    # Analytics page
│   ├── context/             # React Context
│   │   └── AuthContext.tsx  # Authentication context
│   ├── services/            # API services
│   │   └── api.ts           # API client
│   ├── config/              # Configuration
│   │   └── api.ts           # API configuration
│   ├── types/               # TypeScript types
│   │   └── index.ts         # Type definitions
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
├── public/                  # Static assets
├── tailwind.config.js       # Tailwind configuration
├── postcss.config.js        # PostCSS configuration
├── vite.config.ts           # Vite configuration
└── package.json
```

## 🎨 Features

### Authentication
- Login/Register pages
- Protected routes
- Persistent auth state (localStorage)
- Auto-logout on token expiry

### Pages
- **Home**: Feed puisi terbaru
- **Poem Detail**: Detail puisi dengan comments & likes
- **Profile**: User profile dengan CRUD puisi
- **Upload**: Create/Edit puisi
- **Search**: Search poems & users
- **Analytics**: Statistics per puisi

### Components
- **Navbar**: Navigation dengan Apple-style design
- **PoemCard**: Card component untuk puisi
- **PoemEditor**: Form editor untuk create/edit puisi
- **ProfileHeader**: Profile header dengan follow button
- **AnalyticsChart**: Chart untuk analytics data
- **Loading/Error**: Loading & error states

## 🎨 Design System

### Apple-Style Design
- Clean, minimal interface
- Rounded corners (rounded-full buttons, rounded-2xl cards)
- Soft shadows
- Smooth transitions
- San Francisco font stack

### Color Palette
- Primary: Black (#000000)
- Background: White (#FFFFFF)
- Gray: Multiple shades for text & borders
- Accents: Subtle colors for likes, views, etc.

### Typography
- Font: -apple-system, SF Pro Display, system fonts
- Headings: Bold, large sizes
- Body: Regular, readable sizes

## 🔗 API Integration

Frontend menggunakan fetch API untuk berkomunikasi dengan backend:

- All API calls melalui `services/api.ts`
- Authentication token disimpan di localStorage
- Automatic token injection via `fetchWithAuth`
- Error handling dengan user-friendly messages

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3000/api` |

## 🐛 Troubleshooting

- **API Connection Error**: Pastikan backend berjalan di port 3000 (atau set `VITE_API_URL`)
- **CORS Error**: Pastikan backend CORS config mengizinkan origin frontend
- **Auth Not Working**: Check localStorage untuk token, pastikan backend mengembalikan token

## 📝 License

ISC