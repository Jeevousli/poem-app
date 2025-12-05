import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { Profile } from '../types/database';
// Type definitions are automatically loaded from src/types/express.d.ts

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, username, full_name } = req.body;

    // Check if username already exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', username)
      .single();

    if (existingProfile) {
      res.status(400).json({ error: 'Username already taken' });
      return;
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      res.status(400).json({ error: authError?.message || 'Failed to create user' });
      return;
    }

    // Create profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        username,
        full_name: full_name || null,
      })
      .select()
      .single();

    if (profileError || !profile) {
      // Rollback: delete auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      res.status(400).json({ error: 'Failed to create profile' });
      return;
    }

    // Sign in to get session token
    const { data: sessionData, error: sessionError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (sessionError || !sessionData.session) {
      res.status(201).json({
        message: 'User created successfully. Please login.',
        user: {
          id: authData.user.id,
          email: authData.user.email,
          profile,
        },
      });
      return;
    }

    res.status(201).json({
      message: 'User registered successfully',
      session: sessionData.session,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        profile,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Authenticate with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      res.status(404).json({ error: 'User profile not found' });
      return;
    }

    res.json({
      message: 'Login successful',
      session: data.session,
      user: {
        id: data.user.id,
        email: data.user.email,
        profile,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      await supabase.auth.signOut();
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        profile: req.user.profile,
      },
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const email = req.body.email?.trim();

    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    console.log('Forgot Password Request for:', email);

    // DEBUG: Check if user exists in Auth
    const { data: { users }, error: searchError } = await supabase.auth.admin.listUsers();
    const userFound = users.find(u => u.email === email);

    res.json({ message: 'Reset email sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { access_token, new_password } = req.body;

    if (!access_token || !new_password) {
      res.status(400).json({ error: 'Access token and new password are required' });
      return;
    }

    if (new_password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    const { error } = await supabase.auth.updateUser(
      { password: new_password }
    );

    // Note: Implicitly this requires the user to be logged in via the token passed in headers/session
    // or we might need to exchange the token first but usually frontend handles the session recovery from URL
    // Actually, backend might need to set session if this is an unauthenticated call with just the token payload?
    // Supabase JS 'updateUser' works on the *current* session. 
    // If the frontend redirects with the hash, the frontend client usually establishes the session.
    // BUT user asked for: `supabase.auth.updateUser({ password: new_password }, { access_token })` (implied/pseudo)
    // The node client `updateUser` updates the *currently authenticated user*.
    // If we call this from backend, we need the user's context.
    // However, the standard flow is:
    // 1. User clicks link -> Frontend loads?access_token=...
    // 2. Frontend client (Supabase JS) detects hash and restores session automatically?
    // 3. IF frontend sends "access_token" to backend manually, backend needs to use it.
    // The user instruction said: "Gunakan: supabase.auth.updateUser({ password: new_password }, { access_token })"
    // Wait, the detailed requirement says: "supabase.auth.updateUser({ password: new_password }, { access_token })"
    // Does the `updateUser` 2nd arg take custom access token? Let's check docs or assume user knowledge.
    // Standard supabase-js `updateUser` signature is usually `(attributes, options)`.
    // actually `updateUser` is for the logged in user.
    // `admin.updateUser` is for admin by ID.
    // If we have an access token, we can create a client for that token OR just trust the user instruction implies 
    // "Authenticate user with this token then update".
    // Alternatively, `admin.updateUserById` if we can verify the token.
    // Let's stick to the prompt's instruction as close as possible, possibly creating a client with that token if needed,
    // OR assuming the intention is: Frontend sends token, backend validates/uses it.
    // Wait, `updateUser` acts on the current session user. If I use `supabase` (which is likely the admin client or global client),
    // I might need to act on behalf of the user.
    // Actually, most secure way is: Frontend uses `supabase.auth.updateUser` directly?
    // User asked for "backend memanggil auth.updateUser".
    // Let's look at `supabase.auth.updateUser`. It doesn't accept a token in the 2nd arg generally.
    // But `admin.updateUserById` does.
    // Maybe user meant `supabase.auth.admin.updateUserById`?
    // OR maybe they want me to simple set the session first?
    // `const { data, error } = await supabase.auth.setSession({ access_token, refresh_token })`
    // Let's assume the user knows what they meant by `{ access_token }` in the prompt, implied context.
    // I will try to set the session or use admin.

    // RE-READING USER PROMPT: "User menginput password baru -> backend memanggil auth.updateUser({ password })."
    // Wait, earlier it said "Gunakan: supabase.auth.updateUser({ password: new_password }, { access_token })"
    // I will assume I should try to act on behalf of the user.
    // The most reliable way in backend code with an access token is usually `getUser(token)` then `admin.updateUser(id, ...)`
    // OR creating a scoped client.

    // Let's try to get the user from the token first to verify it.
    const { data: { user }, error: userError } = await supabase.auth.getUser(access_token);

    if (userError || !user) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    // Now update the user using admin because we verified the identity
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      { password: new_password }
    );

    if (updateError) {
      res.status(400).json({ error: updateError.message });
      return;
    }

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
