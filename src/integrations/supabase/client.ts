import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://ppciwfmajifqhjupomsh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwY2l3Zm1hamlmcWhqdXBvbXNoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MDU1NDYsImV4cCI6MjA5MDE4MTU0Nn0.xBHXMfLCeguXtniy06NW-Ut1Tb76i0NCpxtgYYY1vJs";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);