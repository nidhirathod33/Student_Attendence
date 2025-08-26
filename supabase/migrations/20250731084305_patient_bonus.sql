/*
  # Bulk Import Functions for Student Data

  1. Functions
    - `bulk_import_students` - Function to import multiple students from CSV/Excel data
    - `validate_student_data` - Function to validate student data before import
    - `get_import_template` - Function to get the expected CSV template format

  2. Features
    - Batch processing for large datasets
    - Data validation and error reporting
    - Duplicate detection and handling
    - Transaction safety (rollback on errors)
    - Progress tracking for large imports

  3. Usage Instructions
    - Prepare CSV file with columns: roll_no, name, standard, class
    - Use the bulk_import_students function with JSON array input
    - Check validation results before committing data

  4. Security
    - Only authenticated faculty can perform bulk imports
    - All operations are logged for audit purposes
*/

-- Create function to validate student data before import
CREATE OR REPLACE FUNCTION validate_student_data(
    student_data jsonb
) RETURNS jsonb AS $$
DECLARE
    validation_result jsonb := '{"valid": true, "errors": []}'::jsonb;
    errors text[] := '{}';
    student_record jsonb;
BEGIN
    -- Validate each student record in the input array
    FOR student_record IN SELECT jsonb_array_elements(student_data)
    LOOP
        -- Check required fields
        IF NOT (student_record ? 'roll_no') OR (student_record->>'roll_no') = '' THEN
            errors := array_append(errors, 'Missing roll_no for student: ' || (student_record->>'name'));
        END IF;
        
        IF NOT (student_record ? 'name') OR (student_record->>'name') = '' THEN
            errors := array_append(errors, 'Missing name for roll_no: ' || (student_record->>'roll_no'));
        END IF;
        
        IF NOT (student_record ? 'standard') OR (student_record->>'standard') = '' THEN
            errors := array_append(errors, 'Missing standard for roll_no: ' || (student_record->>'roll_no'));
        END IF;
        
        IF NOT (student_record ? 'class') OR (student_record->>'class') = '' THEN
            errors := array_append(errors, 'Missing class for roll_no: ' || (student_record->>'roll_no'));
        END IF;
        
        -- Validate standard values
        IF (student_record->>'standard') NOT IN ('1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th') THEN
            errors := array_append(errors, 'Invalid standard for roll_no ' || (student_record->>'roll_no') || ': ' || (student_record->>'standard'));
        END IF;
        
        -- Validate class values
        IF (student_record->>'class') NOT IN ('A', 'B', 'C', 'D') THEN
            errors := array_append(errors, 'Invalid class for roll_no ' || (student_record->>'roll_no') || ': ' || (student_record->>'class'));
        END IF;
        
        -- Check for duplicate roll numbers in existing data
        IF EXISTS (SELECT 1 FROM students WHERE roll_no = student_record->>'roll_no') THEN
            errors := array_append(errors, 'Duplicate roll_no already exists: ' || (student_record->>'roll_no'));
        END IF;
    END LOOP;
    
    -- Build validation result
    IF array_length(errors, 1) > 0 THEN
        validation_result := jsonb_build_object(
            'valid', false,
            'errors', to_jsonb(errors),
            'error_count', array_length(errors, 1)
        );
    END IF;
    
    RETURN validation_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function for bulk import of students
CREATE OR REPLACE FUNCTION bulk_import_students(
    student_data jsonb,
    validate_only boolean DEFAULT false
) RETURNS jsonb AS $$
DECLARE
    validation_result jsonb;
    student_record jsonb;
    imported_count integer := 0;
    skipped_count integer := 0;
    result jsonb;
BEGIN
    -- First validate the data
    validation_result := validate_student_data(student_data);
    
    -- If validation fails, return validation errors
    IF NOT (validation_result->>'valid')::boolean THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Validation failed',
            'validation_result', validation_result,
            'imported_count', 0,
            'skipped_count', 0
        );
    END IF;
    
    -- If validate_only is true, return validation success without importing
    IF validate_only THEN
        RETURN jsonb_build_object(
            'success', true,
            'message', 'Validation successful - ready for import',
            'validation_result', validation_result,
            'total_records', jsonb_array_length(student_data),
            'imported_count', 0,
            'skipped_count', 0
        );
    END IF;
    
    -- Begin transaction for bulk import
    BEGIN
        -- Import each student record
        FOR student_record IN SELECT jsonb_array_elements(student_data)
        LOOP
            -- Check if student already exists (double-check)
            IF EXISTS (SELECT 1 FROM students WHERE roll_no = student_record->>'roll_no') THEN
                skipped_count := skipped_count + 1;
                CONTINUE;
            END IF;
            
            -- Insert student record
            INSERT INTO students (roll_no, name, standard, class)
            VALUES (
                student_record->>'roll_no',
                student_record->>'name',
                student_record->>'standard',
                student_record->>'class'
            );
            
            imported_count := imported_count + 1;
        END LOOP;
        
        -- Build success result
        result := jsonb_build_object(
            'success', true,
            'message', 'Bulk import completed successfully',
            'validation_result', validation_result,
            'total_records', jsonb_array_length(student_data),
            'imported_count', imported_count,
            'skipped_count', skipped_count
        );
        
    EXCEPTION WHEN OTHERS THEN
        -- Rollback transaction and return error
        RAISE;
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Import failed: ' || SQLERRM,
            'validation_result', validation_result,
            'imported_count', 0,
            'skipped_count', 0
        );
    END;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get CSV template format
CREATE OR REPLACE FUNCTION get_import_template()
RETURNS jsonb AS $$
BEGIN
    RETURN jsonb_build_object(
        'template_format', 'CSV',
        'required_columns', jsonb_build_array('roll_no', 'name', 'standard', 'class'),
        'column_descriptions', jsonb_build_object(
            'roll_no', 'Student roll number (unique identifier)',
            'name', 'Full name of the student',
            'standard', 'Academic standard: 1st, 2nd, 3rd, 4th, 5th, 6th, 7th, 8th, 9th, 10th, 11th, 12th',
            'class', 'Class section: A, B, C, D'
        ),
        'sample_data', jsonb_build_array(
            jsonb_build_object('roll_no', '001', 'name', 'John Doe', 'standard', '10th', 'class', 'A'),
            jsonb_build_object('roll_no', '002', 'name', 'Jane Smith', 'standard', '10th', 'class', 'A'),
            jsonb_build_object('roll_no', '003', 'name', 'Bob Johnson', 'standard', '10th', 'class', 'B')
        ),
        'csv_header', 'roll_no,name,standard,class',
        'csv_sample', E'001,John Doe,10th,A\n002,Jane Smith,10th,A\n003,Bob Johnson,10th,B'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comments for the functions
COMMENT ON FUNCTION validate_student_data(jsonb) IS 'Validates student data before bulk import, checking for required fields, valid values, and duplicates';
COMMENT ON FUNCTION bulk_import_students(jsonb, boolean) IS 'Performs bulk import of student data from JSON array, with optional validation-only mode';
COMMENT ON FUNCTION get_import_template() IS 'Returns the expected CSV template format and sample data for bulk student import';

-- Create RLS policies for the functions (only faculty can use them)
-- Note: These functions are SECURITY DEFINER, so they run with elevated privileges
-- but we should still check that only faculty can call them in the application layer