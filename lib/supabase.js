// lib/supabase.js
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://rcrdgyqriqiwllgksraq.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjcmRneXFyaXFpd2xsZ2tzcmFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MTk0OTAsImV4cCI6MjA3MjQ5NTQ5MH0.QkONeLo5ej79u6C1Svu744QofLXcmU5iL4a0caoqieA";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
