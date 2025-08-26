/*
  # Additional Performance Indexes and Optimizations

  1. Performance Indexes
    - Additional indexes for common query patterns
    - Partial indexes for better performance on filtered queries
    - Composite indexes for complex queries

  2. Query Optimization
    - Indexes for attendance reporting queries
    - Indexes for student search and filtering
    - Indexes for parent-student relationship queries

  3. Statistics and Maintenance
    - Enable automatic statistics collection
    - Set up maintenance procedures for optimal performance

  4. Comments
    - Documentation for each index and its purpose
*/

-- Additional performance indexes for common query patterns

-- Index for attendance percentage calculations (student-wise)
CREATE INDEX IF NOT EXISTS idx_attendance_student_status 
    ON attendance(student_id, status) 
    WHERE status = 'Present';

-- Index for subject-wise attendance reports
CREATE INDEX IF NOT EXISTS idx_attendance_subject_status_date 
    ON attendance(subject, status, date) 
    WHERE status = 'Present';

-- Index for class-wise attendance summary
CREATE INDEX IF NOT EXISTS idx_attendance_standard_class_status 
    ON attendance(standard, class, status, date);

-- Index for faculty attendance records
CREATE INDEX IF NOT EXISTS idx_attendance_faculty_date 
    ON attendance(faculty_id, date) 
    WHERE faculty_id IS NOT NULL;

-- Index for recent attendance queries (last 30 days)
CREATE INDEX IF NOT EXISTS idx_attendance_recent 
    ON attendance(date, student_id, status) 
    WHERE date >= CURRENT_DATE - INTERVAL '30 days';

-- Partial index for absent students (for alerts and notifications)
CREATE INDEX IF NOT EXISTS idx_attendance_absent_recent 
    ON attendance(student_id, date, subject) 
    WHERE status = 'Absent' AND date >= CURRENT_DATE - INTERVAL '7 days';

-- Index for monthly attendance reports
CREATE INDEX IF NOT EXISTS idx_attendance_monthly 
    ON attendance(EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date), standard, class);

-- Index for student name search (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_students_name_lower 
    ON students(LOWER(name));

-- Index for parent name search (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_parents_name_lower 
    ON parents(LOWER(name));

-- Index for faculty name search (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_faculty_name_lower 
    ON faculty(LOWER(name));

-- Composite index for attendance analytics
CREATE INDEX IF NOT EXISTS idx_attendance_analytics 
    ON attendance(standard, class, subject, lecture_type, date, status);

-- Index for student roll number search (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_students_roll_no_lower 
    ON students(LOWER(roll_no));

-- Add comments for the indexes
COMMENT ON INDEX idx_attendance_student_status IS 'Optimizes queries for calculating student attendance percentages';
COMMENT ON INDEX idx_attendance_subject_status_date IS 'Optimizes subject-wise attendance reports and analytics';
COMMENT ON INDEX idx_attendance_standard_class_status IS 'Optimizes class-wise attendance summary queries';
COMMENT ON INDEX idx_attendance_faculty_date IS 'Optimizes queries for faculty-specific attendance records';
COMMENT ON INDEX idx_attendance_recent IS 'Optimizes queries for recent attendance data (last 30 days)';
COMMENT ON INDEX idx_attendance_absent_recent IS 'Optimizes queries for recent absent students (alerts and notifications)';
COMMENT ON INDEX idx_attendance_monthly IS 'Optimizes monthly attendance report generation';
COMMENT ON INDEX idx_students_name_lower IS 'Enables case-insensitive student name searches';
COMMENT ON INDEX idx_parents_name_lower IS 'Enables case-insensitive parent name searches';
COMMENT ON INDEX idx_faculty_name_lower IS 'Enables case-insensitive faculty name searches';
COMMENT ON INDEX idx_attendance_analytics IS 'Optimizes complex attendance analytics and reporting queries';
COMMENT ON INDEX idx_students_roll_no_lower IS 'Enables case-insensitive roll number searches';