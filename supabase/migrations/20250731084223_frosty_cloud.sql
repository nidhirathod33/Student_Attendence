/*
  # Create Users Table

  1. New Tables
    - `users`
      - `id` (uuid, primary key) - Unique identifier for each user
      - `role` (varchar(20), not null) - User role (student, parent)
      - `name` (text, not null) - Full name of the user
      - `email` (text, unique, nullable) - Email address (can be null for some students)
      - `roll_no` (text, unique, nullable) - Roll number for students
      - `class` (text, nullable) - Class information
      - `password_hash` (text, not null) - Hashed password for authentication
      - `created_at` (timestamptz, default now()) - Record creation timestamp
      - `updated_at` (timestamptz, default now()) - Record last update timestamp

  2. Security
    - Enable RLS on `users` table
    - Add policy for users to read their own data
    - Add policy for users to update their own profile

  3. Constraints
    - Check constraint for valid role values
    - Unique constraint on email (where not null)
    - Unique constraint on roll_no (where not null)

  4. Indexes
    - Primary key index on `id` (automatic)
    - Index on `role` for role-based queries
    - Index on `email` for login queries
    - Index on `roll_no` for student lookups

  5. Comments
    - Table and column documentation for maintainability
*/

-- Create users table for authentication and user management
CREATE TABLE IF NOT EXISTS users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role varchar(20) NOT NULL,
    name text NOT NULL,
    email text,
    roll_no text,
    class text,
    password_hash text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    
    -- Add check constraint for valid role values
    CONSTRAINT chk_users_role CHECK (
        role IN ('student', 'parent')
    ),
    
    -- Add unique constraints
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_roll_no UNIQUE (roll_no)
);

-- Add table comment
COMMENT ON TABLE users IS 'Stores user authentication and profile information for students and parents';

-- Add column comments
COMMENT ON COLUMN users.id IS 'Unique identifier for each user (UUID)';
COMMENT ON COLUMN users.role IS 'User role - either student or parent';
COMMENT ON COLUMN users.name IS 'Full name of the user';
COMMENT ON COLUMN users.email IS 'Email address for login (can be null for some students)';
COMMENT ON COLUMN users.roll_no IS 'Roll number for students (null for parents)';
COMMENT ON COLUMN users.class IS 'Class information (primarily for students)';
COMMENT ON COLUMN users.password_hash IS 'Hashed password for authentication';
COMMENT ON COLUMN users.created_at IS 'Timestamp when the user record was created';
COMMENT ON COLUMN users.updated_at IS 'Timestamp when the user record was last updated';

-- Create index on role for role-based queries
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Create index on email for login queries
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;

-- Create index on roll_no for student lookups
CREATE INDEX IF NOT EXISTS idx_users_roll_no ON users(roll_no) WHERE roll_no IS NOT NULL;

-- Create index on name for search functionality
CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policy for users to read their own data
CREATE POLICY "Users can read their own data"
    ON users
    FOR SELECT
    TO authenticated
    USING (auth.uid()::text = id::text);

-- Create policy for users to update their own profile
CREATE POLICY "Users can update their own profile"
    ON users
    FOR UPDATE
    TO authenticated
    USING (auth.uid()::text = id::text);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();