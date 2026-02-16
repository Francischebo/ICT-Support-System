import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://lhrqlyhbndsxgtvtqmns.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxocnFseWhibmRzeGd0dnRxbW5zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2NDA4OTYsImV4cCI6MjA4NjIxNjg5Nn0.luwKSZDrB0oNEHlfJk918Fk8AIbSdWlGfn0qZyR5knQ';
const supabase = createClient(supabaseUrl, supabaseKey);

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

export { supabase };