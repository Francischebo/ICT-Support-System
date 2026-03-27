import { createClient } from '@supabase/supabase-js';

// Use the same credentials as the app
const supabaseUrl = 'https://txvysqgqqqiczhtkjdex.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImFlNDM4ODBkLWFkOTUtNGZiYi1iYTdhLTU3ODU1NGEyZjE5YSJ9.eyJwcm9qZWN0SWQiOiJ0eHZ5c3FncXFxaWN6aHRramRleCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzY5NTg3NTcxLCJleHAiOjIwODQ5NDc1NzEsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.cQcdrlNVD4PFIvK643LXUHmP1zjI0YO8IL0ilrdQH44';

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyRLSFixes() {
  console.log('🔧 RLS Policy Fix for User Signup');
  console.log('=====================================');

  try {
    // Test connection
    const { error: testError } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (testError) {
      console.error('❌ Cannot connect to users table:', testError.message);
      return;
    }

    console.log('✅ Connected to database successfully');

    // Provide SQL commands for manual execution
    console.log('\n📋 COPY AND RUN THIS SQL IN YOUR SUPABASE DASHBOARD:');
    console.log('====================================================');
    console.log(`
-- Fix RLS policies for user signup
-- Run this in Supabase Dashboard > SQL Editor

-- Enable RLS on users table (if not already enabled)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop any existing conflicting policies
DROP POLICY IF EXISTS "Users can view own record" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;
DROP POLICY IF EXISTS "Users can insert own record during signup" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can update all users" ON users;
DROP POLICY IF EXISTS "Admins can insert new users" ON users;

-- Allow unauthenticated users to insert during signup
CREATE POLICY "Users can insert own record during signup" ON users
  FOR INSERT
  WITH CHECK (auth.uid() IS NULL);

-- Users can view their own records
CREATE POLICY "Users can view own record" ON users
  FOR SELECT
  USING (auth.uid()::text = id::text);

-- Users can update their own records
CREATE POLICY "Users can update own record" ON users
  FOR UPDATE
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);

-- Admins can view all users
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

-- Admins can update all users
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

-- Admins can insert new users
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
    `);
    console.log('====================================================');

    console.log('\n📖 INSTRUCTIONS:');
    console.log('1. Go to https://supabase.com/dashboard');
    console.log('2. Select your project (the one with databasepad.com URL)');
    console.log('3. Click "SQL Editor" in the left sidebar');
    console.log('4. Copy the SQL above and paste it');
    console.log('5. Click "Run" to execute');
    console.log('\n✅ After running this SQL, user signup will work!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the script
applyRLSFixes();