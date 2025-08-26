/*
  # Create Attendance Table

  1. New Tables
    - `attendance`
      - `id` (uuid, primary key) - Unique identifier for each attendance record
      - `student_id` (uuid, foreign key, not null) - References students(id)
      - `subject` (text, not null) - Subject name for the attendance record
      - `class` (text, not null) - Class section (A, B, C, D)
      - `standard` (text, not null) - Academic standard (1st through 12th)
      - `lecture_type` (varchar(10), not null) - Type of lecture (Theory, Practical)
      - `date` (date, not null) - Date of the attendance
      - `status` (varchar(10), not null) - Attendance status (Present, Absent)
      - `faculty_id` (uuid, foreign key, nullable) - References faculty(id)
      - `created_at` (timestamptz, default now()) - Record creation timestamp
      - `updated_at` (timestamptz, default now()) - Record last update timestamp

  2. Security
    - Enable RLS on `attendance` table
    - Add policy for students to read their own attendance
    - Add policy for parents to read their child's attendance
    - Add policy for faculty to manage attendance records

  3. Foreign Keys
    - `student_id` references `students(id)` with CASCADE options
    - `faculty_id` references `faculty(id)` with SET NULL option

  4. Constraints
    - Check constraint for valid lecture_type values
    - Check constraint for valid status values
    - Check constraint for valid class values
    - Check constraint for valid standard values
    - Unique constraint to prevent duplicate attendance records

  5. Indexes
    - Primary key index on `id` (automatic)
    - Composite index on `student_id` and `date` for student attendance queries
    - Composite index on `class`, `subject`, and `date` for class-wise reports
    - Index on `faculty_id` for faculty-specific queries
    - Index on `date` for date-range queries

  6. Comments
    - Table and column documentation for maintainability
*/

-- Create attendance table to store daily attendance records
CREATE TABLE IF NOT EXISTS attendance (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id uuid NOT NULL,
    subject text NOT NULL,
    class text NOT NULL,
    standard text NOT NULL,
    lecture_type varchar(10) NOT NULL,
    date date NOT NULL,
    status varchar(10) NOT NULL,
    faculty_id uuid,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    
    -- Add foreign key constraints
    CONSTRAINT fk_attendance_student_id 
        FOREIGN KEY (student_id) 
        REFERENCES students(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_attendance_faculty_id 
        FOREIGN KEY (faculty_id) 
        REFERENCES faculty(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Add check constraints for valid values
    CONSTRAINT chk_attendance_lecture_type CHECK (
        lecture_type IN ('Theory', 'Practical')
    ),
    
    CONSTRAINT chk_attendance_status CHECK (
        status IN ('Present', 'Absent')
    ),
    
    CONSTRAINT chk_attendance_class CHECK (
        class IN ('A', 'B', 'C', 'D')
    ),
    
    CONSTRAINT chk_attendance_standard CHECK (
        standard IN ('1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th')
    ),
    
    -- Add unique constraint to prevent duplicate attendance records
    CONSTRAINT uq_attendance_student_subject_date_type 
        UNIQUE (student_id, subject, date, lecture_type)
);

-- Add table comment
COMMENT ON TABLE attendance IS 'Stores daily attendance records for students across different subjects and lecture types';

-- Add column comments
COMMENT ON COLUMN attendance.id IS 'Unique identifier for each attendance record (UUID)';
COMMENT ON COLUMN attendance.student_id IS 'Foreign key reference to students table';
COMMENT ON COLUMN attendance.subject IS 'Name of the subject for which attendance is being recorded';
COMMENT ON COLUMN attendance.class IS 'Class section (A, B, C, or D)';
COMMENT ON COLUMN attendance.standard IS 'Academic standard/grade (1st through 12th)';
COMMENT ON COLUMN attendance.lecture_type IS 'Type of lecture - Theory or Practical';
COMMENT ON COLUMN attendance.date IS 'Date when the attendance was recorded';
COMMENT ON COLUMN attendance.status IS 'Attendance status - Present or Absent';
COMMENT ON COLUMN attendance.faculty_id IS 'Foreign key reference to faculty who recorded the attendance (nullable)';
COMMENT ON COLUMN attendance.created_at IS 'Timestamp when the attendance record was created';
COMMENT ON COLUMN attendance.updated_at IS 'Timestamp when the attendance record was last updated';

-- Create performance indexes as specified in requirements
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_class_subject_date ON attendance(class, subject, date);

-- Additional indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_attendance_faculty_id ON attendance(faculty_id) WHERE faculty_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_subject ON attendance(subject);
CREATE INDEX IF NOT EXISTS idx_attendance_standard_class ON attendance(standard, class);

-- Enable Row Level Security
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Create policy for students to read their own attendance
CREATE POLICY "Students can read their own attendance"
    ON attendance
    FOR SELECT
    TO authenticated
    USING (
        student_id IN (
            SELECT id FROM students WHERE id::text = auth.uid()::text
        )
    );

-- Create policy for parents to read their child's attendance
CREATE POLICY "Parents can read their child's attendance"
    ON attendance
    FOR SELECT
    TO authenticated
    USING (
        student_id IN (
            SELECT s.id 
            FROM students s 
            JOIN parents p ON s.roll_no = p.linked_student_roll 
            WHERE p.id::text = auth.uid()::text
        )
    );

-- Create policy for faculty to read all attendance records
CREATE POLICY "Faculty can read all attendance records"
    ON attendance
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM faculty WHERE id::text = auth.uid()::text
        )
    );

-- Create policy for faculty to insert attendance records
CREATE POLICY "Faculty can insert attendance records"
    ON attendance
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM faculty WHERE id::text = auth.uid()::text
        )
    );

-- Create policy for faculty to update attendance records
CREATE POLICY "Faculty can update attendance records"
    ON attendance
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM faculty WHERE id::text = auth.uid()::text
        )
    );

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_attendance_updated_at
    BEFORE UPDATE ON attendance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();