/*
  # Create Aim Ahead Database Schema

  1. New Tables
    - `days`
      - `id` (uuid, primary key)
      - `day_number` (integer)
      - `date` (date)
      - `user_id` (uuid, references auth.users)
      - `created_at` (timestamp)
    - `tasks`
      - `id` (uuid, primary key)
      - `day_id` (uuid, references days)
      - `text` (text)
      - `status` (text, enum: completed, missed, pending)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    - `user_stats`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `current_streak` (integer, default 0)
      - `longest_streak` (integer, default 0)
      - `total_tasks_completed` (integer, default 0)
      - `total_tasks_created` (integer, default 0)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create days table
CREATE TABLE IF NOT EXISTS days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_number integer NOT NULL,
  date date NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_id uuid REFERENCES days(id) ON DELETE CASCADE,
  text text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('completed', 'missed', 'pending')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_stats table
CREATE TABLE IF NOT EXISTS user_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  current_streak integer DEFAULT 0,
  longest_streak integer DEFAULT 0,
  total_tasks_completed integer DEFAULT 0,
  total_tasks_created integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE days ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

-- Create policies for days table
CREATE POLICY "Users can read own days"
  ON days
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own days"
  ON days
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own days"
  ON days
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own days"
  ON days
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for tasks table
CREATE POLICY "Users can read own tasks"
  ON tasks
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM days 
      WHERE days.id = tasks.day_id 
      AND days.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own tasks"
  ON tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM days 
      WHERE days.id = tasks.day_id 
      AND days.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own tasks"
  ON tasks
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM days 
      WHERE days.id = tasks.day_id 
      AND days.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own tasks"
  ON tasks
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM days 
      WHERE days.id = tasks.day_id 
      AND days.user_id = auth.uid()
    )
  );

-- Create policies for user_stats table
CREATE POLICY "Users can read own stats"
  ON user_stats
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own stats"
  ON user_stats
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own stats"
  ON user_stats
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to update task updated_at timestamp
CREATE OR REPLACE FUNCTION update_task_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for tasks table
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_task_updated_at();

-- Create function to update user stats
CREATE OR REPLACE FUNCTION update_user_stats()
RETURNS TRIGGER AS $$
DECLARE
  user_id_val uuid;
  completed_count integer;
  total_count integer;
BEGIN
  -- Get user_id from the day
  SELECT d.user_id INTO user_id_val
  FROM days d
  WHERE d.id = COALESCE(NEW.day_id, OLD.day_id);

  -- Calculate totals for this user
  SELECT 
    COUNT(*) FILTER (WHERE t.status = 'completed'),
    COUNT(*)
  INTO completed_count, total_count
  FROM tasks t
  JOIN days d ON d.id = t.day_id
  WHERE d.user_id = user_id_val;

  -- Update or insert user stats
  INSERT INTO user_stats (user_id, total_tasks_completed, total_tasks_created, updated_at)
  VALUES (user_id_val, completed_count, total_count, now())
  ON CONFLICT (user_id)
  DO UPDATE SET
    total_tasks_completed = completed_count,
    total_tasks_created = total_count,
    updated_at = now();

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers for user stats updates
CREATE TRIGGER update_user_stats_on_task_change
  AFTER INSERT OR UPDATE OR DELETE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_user_stats();