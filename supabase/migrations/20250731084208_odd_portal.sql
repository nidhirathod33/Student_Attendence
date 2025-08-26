/*
  # Create Faculty Table

  1. New Tables
    - `faculty`
      - `id` (uuid, primary key) - Unique identifier for each faculty member
      - `name` (text, not null) - Full name of the faculty member
      - `email` (text, unique, not null) - Email address for login and communication
      - `created_at` (timestamptz, default now()) - Record creation timestamp
      - `updated_at` (timestamptz, default now()) - Record last update timestamp

  2. Security
    - Enable RLS on `faculty` table
    - Add policy for authenticated users to read faculty data
    - Add policy for faculty to update their own profile

  3. Indexes
    - Primary key index on `id` (automatic)
    - Unique index on `email` (automatic)
    - Index on `name` for search functionality

  4. Comments
    - Table and column documentation for maintainability
*/

-- Create faculty table to store faculty/teacher information
CREATE TABLE IF NOT EXISTS faculty (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    email text UNIQUE NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Add table comment
COMMENT ON TABLE faculty IS 'Stores faculty/teacher information for the attendance management system';

-- Add column comments
COMMENT ON COLUMN faculty.id IS 'Unique identifier for each faculty member (UUID)';
COMMENT ON COLUMN faculty.name IS 'Full name of the faculty member';
COMMENT ON COLUMN faculty.email IS 'Email address used for login and communication (must be unique)';
COMMENT ON COLUMN faculty.created_at IS 'Timestamp when the faculty record was created';
COMMENT ON COLUMN faculty.updated_at IS 'Timestamp when the faculty record was last updated';

-- Create index on name for search functionality
CREATE INDEX IF NOT EXISTS idx_faculty_name ON faculty(name);

-- Create index on email for login queries (already unique, but explicit for performance)
CREATE INDEX IF NOT EXISTS idx_faculty_email ON faculty(email);

-- Enable Row Level Security
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users to read faculty data
CREATE POLICY "Faculty data is readable by authenticated users"
    ON faculty
    FOR SELECT
    TO authenticated
    USING (true);

-- Create policy for faculty to update their own profile
CREATE POLICY "Faculty can update their own profile"
    ON faculty
    FOR UPDATE
    TO authenticated
    USING (auth.uid()::text = id::text);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_faculty_updated_at
    BEFORE UPDATE ON faculty
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();