/*
  # Create Students Table

  1. New Tables
    - `students`
      - `id` (uuid, primary key) - Unique identifier for each student
      - `roll_no` (text, unique, not null) - Student roll number (unique identifier)
      - `name` (text, not null) - Full name of the student
      - `standard` (text, not null) - Academic standard/grade (1st, 2nd, ..., 12th)
      - `class` (text, not null) - Class section (A, B, C, D)
      - `created_at` (timestamptz, default now()) - Record creation timestamp
      - `updated_at` (timestamptz, default now()) - Record last update timestamp

  2. Security
    - Enable RLS on `students` table
    - Add policy for authenticated users to read student data
    - Add policy for students to read their own data

  3. Constraints
    - Check constraint for valid standard values
    - Check constraint for valid class values
    - Unique constraint on roll_no

  4. Indexes
    - Primary key index on `id` (automatic)
    - Unique index on `roll_no` (automatic)
    - Composite index on `standard` and `class` for class-wise queries
    - Index on `name` for search functionality

  5. Comments
    - Table and column documentation for maintainability
*/

-- Create students table to store student information
CREATE TABLE IF NOT EXISTS students (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    roll_no text UNIQUE NOT NULL,
    name text NOT NULL,
    standard text NOT NULL,
    class text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    
    -- Add check constraints for valid values
    CONSTRAINT chk_students_standard CHECK (
        standard IN ('1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th')
    ),
    CONSTRAINT chk_students_class CHECK (
        class IN ('A', 'B', 'C', 'D')
    )
);

-- Add table comment
COMMENT ON TABLE students IS 'Stores student information including roll number, name, standard, and class';

-- Add column comments
COMMENT ON COLUMN students.id IS 'Unique identifier for each student (UUID)';
COMMENT ON COLUMN students.roll_no IS 'Student roll number - unique identifier within the institution';
COMMENT ON COLUMN students.name IS 'Full name of the student';
COMMENT ON COLUMN students.standard IS 'Academic standard/grade (1st through 12th)';
COMMENT ON COLUMN students.class IS 'Class section (A, B, C, or D)';
COMMENT ON COLUMN students.created_at IS 'Timestamp when the student record was created';
COMMENT ON COLUMN students.updated_at IS 'Timestamp when the student record was last updated';

-- Create composite index on standard and class for efficient class-wise queries
CREATE INDEX IF NOT EXISTS idx_students_standard_class ON students(standard, class);

-- Create index on name for search functionality
CREATE INDEX IF NOT EXISTS idx_students_name ON students(name);

-- Create index on roll_no for quick lookups (already unique, but explicit for performance)
CREATE INDEX IF NOT EXISTS idx_students_roll_no ON students(roll_no);

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users to read student data
CREATE POLICY "Student data is readable by authenticated users"
    ON students
    FOR SELECT
    TO authenticated
    USING (true);

-- Create policy for students to update their own profile (if needed)
CREATE POLICY "Students can update their own profile"
    ON students
    FOR UPDATE
    TO authenticated
    USING (auth.uid()::text = id::text);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_students_updated_at
    BEFORE UPDATE ON students
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();