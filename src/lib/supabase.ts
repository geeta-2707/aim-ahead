import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Day {
  id: string;
  day_number: number;
  date: string;
  user_id: string;
  created_at: string;
}

export interface Task {
  id: string;
  day_id: string;
  text: string;
  status: 'completed' | 'missed' | 'pending';
  created_at: string;
  updated_at: string;
}

export interface UserStats {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  total_tasks_completed: number;
  total_tasks_created: number;
  updated_at: string;
}

export interface DayWithTasks extends Day {
  tasks: Task[];
}