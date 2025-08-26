/*
  # Create Parents Table

  1. New Tables
    - `parents`
      - `id` (uuid, primary key) - Unique identifier for each parent
      - `name` (text, not null) - Full name of the parent
      - `linked_student_roll` (text, foreign key, not null) - References students(roll_no)
      - `password_hash` (text, not null) - Hashed password for authentication
      - `created_at` (timestamptz, default now()) - Record creation timestamp
      - `updated_at` (timestamptz, default now()) - Record last update timestamp

  2. Security
    - Enable RLS on `parents` table
    - Add policy for parents to read their own data
    - Add policy for parents to update their own profile

  3. Foreign Keys
    - `linked_student_roll` references `students(roll_no)` with CASCADE options

  4. Indexes
    - Primary key index on `id` (automatic)
    - Index on `linked_student_roll` for student-parent relationship queries
    - Index on `name` for search functionality

  5. Comments
    - Table and column documentation for maintainability
*/

-- Create parents table to store parent information and link to students
CREATE TABLE IF NOT EXISTS parents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    linked_student_roll text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    
    -- Add foreign key constraint
    CONSTRAINT fk_parents_student_roll 
        FOREIGN KEY (linked_student_roll) 
        REFERENCES students(roll_no) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Add table comment
COMMENT ON TABLE parents IS 'Stores parent information and links them to their children (students)';

-- Add column comments
COMMENT ON COLUMN parents.id IS 'Unique identifier for each parent (UUID)';
COMMENT ON COLUMN parents.name IS 'Full name of the parent';
COMMENT ON COLUMN parents.linked_student_roll IS 'Roll number of the linked student (foreign key to students table)';
COMMENT ON COLUMN parents.password_hash IS 'Hashed password for parent authentication';
COMMENT ON COLUMN parents.created_at IS 'Timestamp when the parent record was created';
COMMENT ON COLUMN parents.updated_at IS 'Timestamp when the parent record was last updated';

-- Create index on linked_student_roll for efficient parent-student relationship queries
CREATE INDEX IF NOT EXISTS idx_parents_linked_student_roll ON parents(linked_student_roll);

-- Create index on name for search functionality
CREATE INDEX IF NOT EXISTS idx_parents_name ON parents(name);

-- Enable Row Level Security
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;

-- Create policy for parents to read their own data
CREATE POLICY "Parents can read their own data"
    ON parents
    FOR SELECT
    TO authenticated
    USING (auth.uid()::text = id::text);

-- Create policy for parents to update their own profile
CREATE POLICY "Parents can update their own profile"
    ON parents
    FOR UPDATE
    TO authenticated
    USING (auth.uid()::text = id::text);

-- Create policy for parents to read their linked student's data
CREATE POLICY "Parents can read their linked student data"
    ON students
    FOR SELECT
    TO authenticated
    USING (
        roll_no IN (
            SELECT linked_student_roll 
            FROM parents 
            WHERE id::text = auth.uid()::text
        )
    );

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_parents_updated_at
    BEFORE UPDATE ON parents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();