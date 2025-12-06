import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Home } from './pages/Home';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { PoemDetail } from './pages/PoemDetail';
import { Profile } from './pages/Profile';
import { Upload } from './pages/Upload';
import { EditPoem } from './pages/EditPoem';
import { Search } from './pages/Search';
import { Analytics } from './pages/Analytics';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="relative min-h-screen text-foreground font-serif">
          <Navbar />
          <main className="pt-0 md:pt-0 pb-24 md:pb-0 transition-colors duration-500">
            {/* Main container with padding to avoid overlap with fixed navbar if needed, 
                 but Navbar has built-in padding/spacing via its height. 
                 We'll add top padding here if the Navbar is fixed and overlapping content.
             */}
            <div className="max-w-7xl mx-auto pt-16 md:pt-20 px-4 sm:px-6 lg:px-8 pb-24 md:pb-8 animate-scale-in">
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Protected Routes */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Home />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poem/:id"
                  element={
                    <ProtectedRoute>
                      <PoemDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/:username"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/upload"
                  element={
                    <ProtectedRoute>
                      <Upload />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poem/:id/edit"
                  element={
                    <ProtectedRoute>
                      <EditPoem />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/search"
                  element={
                    <ProtectedRoute>
                      <Search />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <ProtectedRoute>
                      <Analytics />
                    </ProtectedRoute>
                  }
                />

                {/* Redirect unknown routes to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
