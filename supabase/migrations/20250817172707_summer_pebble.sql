/*
  # Insert Dummy Data for Aim Ahead

  1. Sample Data
    - Creates sample days for the last 7 days
    - Adds various tasks with different statuses
    - Initializes user stats

  Note: This will only work after a user is authenticated
*/

-- This function will be called to insert dummy data for a specific user
CREATE OR REPLACE FUNCTION insert_dummy_data_for_user(target_user_id uuid)
RETURNS void AS $$
DECLARE
  day_record record;
  day_id_var uuid;
  i integer;
BEGIN
  -- Insert days for the last 7 days
  FOR i IN 0..6 LOOP
    INSERT INTO days (day_number, date, user_id)
    VALUES (
      i + 1,
      CURRENT_DATE - INTERVAL '6 days' + INTERVAL '1 day' * i,
      target_user_id
    )
    RETURNING id INTO day_id_var;

    -- Insert sample tasks for each day
    CASE i
      WHEN 0 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'completed'),
        (day_id_var, 'Read for 30 minutes', 'completed'),
        (day_id_var, 'Complete project tasks', 'completed'),
        (day_id_var, 'Meditation', 'completed');
      
      WHEN 1 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'completed'),
        (day_id_var, 'Read for 30 minutes', 'completed'),
        (day_id_var, 'Complete project tasks', 'missed'),
        (day_id_var, 'Learn new skill', 'completed');
      
      WHEN 2 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'completed'),
        (day_id_var, 'Read for 30 minutes', 'missed'),
        (day_id_var, 'Complete project tasks', 'completed'),
        (day_id_var, 'Meditation', 'completed'),
        (day_id_var, 'Call family', 'completed');
      
      WHEN 3 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'missed'),
        (day_id_var, 'Read for 30 minutes', 'completed'),
        (day_id_var, 'Complete project tasks', 'completed'),
        (day_id_var, 'Grocery shopping', 'completed');
      
      WHEN 4 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'completed'),
        (day_id_var, 'Read for 30 minutes', 'completed'),
        (day_id_var, 'Complete project tasks', 'completed'),
        (day_id_var, 'Meditation', 'missed'),
        (day_id_var, 'Plan weekend', 'completed');
      
      WHEN 5 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'completed'),
        (day_id_var, 'Read for 30 minutes', 'pending'),
        (day_id_var, 'Complete project tasks', 'pending'),
        (day_id_var, 'Team meeting', 'completed');
      
      WHEN 6 THEN
        INSERT INTO tasks (day_id, text, status) VALUES
        (day_id_var, 'Morning workout', 'pending'),
        (day_id_var, 'Read for 30 minutes', 'pending'),
        (day_id_var, 'Complete project tasks', 'pending'),
        (day_id_var, 'Meditation', 'pending'),
        (day_id_var, 'Review weekly goals', 'pending');
    END CASE;
  END LOOP;

  -- The user stats will be automatically updated by the trigger
  RAISE NOTICE 'Dummy data inserted successfully for user %', target_user_id;
END;
$$ LANGUAGE plpgsql;