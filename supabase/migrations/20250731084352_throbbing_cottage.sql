/*
  # Create Views for Common Reporting Queries

  1. Views
    - `student_attendance_summary` - Overall attendance percentage per student
    - `class_attendance_summary` - Class-wise attendance statistics
    - `subject_attendance_summary` - Subject-wise attendance statistics
    - `daily_attendance_report` - Daily attendance report for all classes
    - `parent_student_view` - Combined view for parent dashboard

  2. Benefits
    - Simplified complex queries
    - Consistent reporting logic
    - Better performance for common reports
    - Easier maintenance of reporting logic

  3. Security
    - Views inherit RLS policies from underlying tables
    - Additional access controls where needed
*/

-- View for student attendance summary (overall percentage per student)
CREATE OR REPLACE VIEW student_attendance_summary AS
SELECT 
    s.id,
    s.roll_no,
    s.name,
    s.standard,
    s.class,
    COUNT(a.id) as total_classes,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absent_count,
    ROUND(
        (COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0) / 
        NULLIF(COUNT(a.id), 0), 2
    ) as attendance_percentage,
    MIN(a.date) as first_attendance_date,
    MAX(a.date) as last_attendance_date
FROM students s
LEFT JOIN attendance a ON s.id = a.student_id
GROUP BY s.id, s.roll_no, s.name, s.standard, s.class;

-- View for class-wise attendance summary
CREATE OR REPLACE VIEW class_attendance_summary AS
SELECT 
    standard,
    class,
    COUNT(DISTINCT student_id) as total_students,
    COUNT(id) as total_classes_conducted,
    COUNT(CASE WHEN status = 'Present' THEN 1 END) as total_present,
    COUNT(CASE WHEN status = 'Absent' THEN 1 END) as total_absent,
    ROUND(
        (COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0) / 
        NULLIF(COUNT(id), 0), 2
    ) as class_attendance_percentage
FROM attendance
GROUP BY standard, class
ORDER BY standard, class;

-- View for subject-wise attendance summary
CREATE OR REPLACE VIEW subject_attendance_summary AS
SELECT 
    subject,
    lecture_type,
    standard,
    class,
    COUNT(DISTINCT student_id) as total_students,
    COUNT(id) as total_classes,
    COUNT(CASE WHEN status = 'Present' THEN 1 END) as present_count,
    COUNT(CASE WHEN status = 'Absent' THEN 1 END) as absent_count,
    ROUND(
        (COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0) / 
        NULLIF(COUNT(id), 0), 2
    ) as attendance_percentage
FROM attendance
GROUP BY subject, lecture_type, standard, class
ORDER BY standard, class, subject, lecture_type;

-- View for daily attendance report
CREATE OR REPLACE VIEW daily_attendance_report AS
SELECT 
    a.date,
    a.standard,
    a.class,
    a.subject,
    a.lecture_type,
    COUNT(a.id) as total_students,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absent_count,
    ROUND(
        (COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0) / 
        NULLIF(COUNT(a.id), 0), 2
    ) as daily_attendance_percentage,
    f.name as faculty_name
FROM attendance a
LEFT JOIN faculty f ON a.faculty_id = f.id
GROUP BY a.date, a.standard, a.class, a.subject, a.lecture_type, f.name
ORDER BY a.date DESC, a.standard, a.class, a.subject;

-- View for parent dashboard (combines student and attendance data)
CREATE OR REPLACE VIEW parent_student_view AS
SELECT 
    p.id as parent_id,
    p.name as parent_name,
    s.id as student_id,
    s.roll_no,
    s.name as student_name,
    s.standard,
    s.class,
    COUNT(a.id) as total_classes,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absent_count,
    ROUND(
        (COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0) / 
        NULLIF(COUNT(a.id), 0), 2
    ) as attendance_percentage,
    -- Recent absence count (last 7 days)
    COUNT(CASE 
        WHEN a.status = 'Absent' AND a.date >= CURRENT_DATE - INTERVAL '7 days' 
        THEN 1 
    END) as recent_absences
FROM parents p
JOIN students s ON p.linked_student_roll = s.roll_no
LEFT JOIN attendance a ON s.id = a.student_id
GROUP BY p.id, p.name, s.id, s.roll_no, s.name, s.standard, s.class;

-- View for low attendance alerts (students with < 75% attendance)
CREATE OR REPLACE VIEW low_attendance_alerts AS
SELECT 
    s.id,
    s.roll_no,
    s.name,
    s.standard,
    s.class,
    sas.attendance_percentage,
    sas.total_classes,
    sas.absent_count,
    -- Get parent information if available
    p.name as parent_name,
    p.id as parent_id
FROM student_attendance_summary sas
JOIN students s ON sas.id = s.id
LEFT JOIN parents p ON s.roll_no = p.linked_student_roll
WHERE sas.attendance_percentage < 75
ORDER BY sas.attendance_percentage ASC;

-- Add comments for the views
COMMENT ON VIEW student_attendance_summary IS 'Provides overall attendance statistics for each student';
COMMENT ON VIEW class_attendance_summary IS 'Provides attendance statistics aggregated by class';
COMMENT ON VIEW subject_attendance_summary IS 'Provides attendance statistics aggregated by subject and lecture type';
COMMENT ON VIEW daily_attendance_report IS 'Provides daily attendance reports for all classes and subjects';
COMMENT ON VIEW parent_student_view IS 'Combines parent and student data with attendance statistics for parent dashboard';
COMMENT ON VIEW low_attendance_alerts IS 'Identifies students with attendance below 75% for alert purposes';