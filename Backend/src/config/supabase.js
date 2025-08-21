const { createClient } = require('@supabase/supabase-js');

// Supabase configuration - Use environment variables for hosted deployment
const supabaseUrl = process.env.SUPABASE_URL || 'https://zekpxswndrlqqszmxhwb.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpla3B4c3duZHJscXFzem14aHdiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTI2NjY1OCwiZXhwIjoyMDcwODQyNjU4fQ.Tled2alDDtDMTri7oXmyeh5DkE38tbhiRyiK_JoxxQI';

console.log('🔗 Initializing Supabase client with project ID: zekpxswndrlqqszmxhwb');

const supabase = createClient(supabaseUrl, supabaseServiceKey);

module.exports = supabase;

