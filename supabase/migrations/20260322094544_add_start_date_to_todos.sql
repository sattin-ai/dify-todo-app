/*
  # Add start_date to todos table

  1. Changes
    - Add `start_date` column to `todos` table (optional date field)
    - Rename `due_date` conceptually to `end_date` (keeping column name for compatibility)
    - This allows todos to have a date range: start_date to due_date (end_date)
  
  2. Notes
    - `start_date` is nullable - if null, the todo is for a single day (due_date only)
    - If both start_date and due_date are set, the todo spans that date range
    - Existing todos will have null start_date, maintaining backward compatibility
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'start_date'
  ) THEN
    ALTER TABLE todos ADD COLUMN start_date date;
  END IF;
END $$;