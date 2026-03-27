-- ============================================================================
-- ADD DELETE POLICY FOR ADMINS ON USERS TABLE
-- ============================================================================
--
-- This script adds the missing Row Level Security policy to allow admins to delete users.
--
-- Purpose: Enable admin user deletion
--

-- Policy: Admins can delete users
CREATE POLICY "Admins can delete users" ON public.users
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id::text = auth.uid()::text
      AND role = 'admin'
      AND is_active = true
    )
  );
