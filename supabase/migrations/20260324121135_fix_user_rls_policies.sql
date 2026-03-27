-- ============================================================================
-- FIX USER RLS POLICIES FOR SIGNUP FUNCTIONALITY
-- ============================================================================
--
-- This migration fixes Row Level Security policies for the users table
-- to allow user signup while maintaining security.
--
-- Created: March 24, 2026
-- Purpose: Enable user registration with proper RLS policies
--

-- Enable RLS on users table if not already enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view own record" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;
DROP POLICY IF EXISTS "Users can insert own record during signup" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can update all users" ON users;

-- Policy 1: Allow anyone to insert during signup (for user registration)
-- This allows unauthenticated users to create their own account
CREATE POLICY "Users can insert own record during signup" ON users
  FOR INSERT
  WITH CHECK (auth.uid() IS NULL OR auth.uid()::text = id::text);

-- Policy 2: Users can view their own record
CREATE POLICY "Users can view own record" ON users
  FOR SELECT
  USING (auth.uid()::text = id::text);

-- Policy 3: Users can update their own record
CREATE POLICY "Users can update own record" ON users
  FOR UPDATE
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);

-- Policy 4: Admins can view all users
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id::text = auth.uid()::text
      AND role = 'admin'
      AND is_active = true
    )
  );

-- Policy 5: Admins can update all users
CREATE POLICY "Admins can update all users" ON users
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id::text = auth.uid()::text
      AND role = 'admin'
      AND is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id::text = auth.uid()::text
      AND role = 'admin'
      AND is_active = true
    )
  );

-- Policy 6: Admins can insert new users (for admin user creation)
CREATE POLICY "Admins can insert new users" ON users
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id::text = auth.uid()::text
      AND role = 'admin'
      AND is_active = true
    )
  );