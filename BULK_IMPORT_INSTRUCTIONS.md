# Bulk Import Instructions for Student Data

## Overview
This document provides detailed instructions for bulk importing student data from Excel/CSV files into the Student Attendance Management System.

## Prerequisites
- Database must be set up with all required tables
- User must have faculty-level access
- CSV/Excel file must be properly formatted

## CSV File Format

### Required Columns
The CSV file must contain exactly these columns in this order:
```
roll_no,name,standard,class
```

### Column Specifications

| Column | Type | Required | Valid Values | Description |
|--------|------|----------|--------------|-------------|
| roll_no | Text | Yes | Any unique string | Student roll number (must be unique) |
| name | Text | Yes | Any string | Full name of the student |
| standard | Text | Yes | 1st, 2nd, 3rd, 4th, 5th, 6th, 7th, 8th, 9th, 10th, 11th, 12th | Academic standard/grade |
| class | Text | Yes | A, B, C, D | Class section |

### Sample CSV Content
```csv
roll_no,name,standard,class
001,John Doe,10th,A
002,Jane Smith,10th,A
003,Bob Johnson,10th,B
004,Alice Brown,9th,A
005,Charlie Wilson,9th,B
```

## Import Process

### Step 1: Prepare Your Data
1. Create a CSV file with the required format
2. Ensure all roll numbers are unique
3. Verify that standard and class values are valid
4. Remove any empty rows or columns

### Step 2: Validate Data (Recommended)
Before importing, validate your data using the validation function:

```sql
-- Convert your CSV data to JSON format and validate
SELECT validate_student_data('[
    {"roll_no": "001", "name": "John Doe", "standard": "10th", "class": "A"},
    {"roll_no": "002", "name": "Jane Smith", "standard": "10th", "class": "A"}
]'::jsonb);
```

### Step 3: Perform Bulk Import
Use the bulk import function to import your data:

```sql
-- Import student data (replace with your actual data)
SELECT bulk_import_students('[
    {"roll_no": "001", "name": "John Doe", "standard": "10th", "class": "A"},
    {"roll_no": "002", "name": "Jane Smith", "standard": "10th", "class": "A"},
    {"roll_no": "003", "name": "Bob Johnson", "standard": "10th", "class": "B"}
]'::jsonb);
```

### Step 4: Verify Import Results
Check the import results and verify data:

```sql
-- Check imported students
SELECT * FROM students WHERE roll_no IN ('001', '002', '003');

-- Get import statistics
SELECT 
    standard,
    class,
    COUNT(*) as student_count
FROM students 
GROUP BY standard, class 
ORDER BY standard, class;
```

## Using the Helper Functions

### Get Template Format
```sql
-- Get the expected CSV template format
SELECT get_import_template();
```

### Validation Only Mode
```sql
-- Validate data without importing (dry run)
SELECT bulk_import_students('[...]'::jsonb, true);
```

## Error Handling

### Common Validation Errors
- **Missing required fields**: Ensure all columns (roll_no, name, standard, class) are present
- **Invalid standard values**: Must be one of: 1st, 2nd, 3rd, 4th, 5th, 6th, 7th, 8th, 9th, 10th, 11th, 12th
- **Invalid class values**: Must be one of: A, B, C, D
- **Duplicate roll numbers**: Each roll_no must be unique across the entire system

### Error Response Format
```json
{
  "success": false,
  "message": "Validation failed",
  "validation_result": {
    "valid": false,
    "errors": [
      "Missing roll_no for student: John Doe",
      "Invalid standard for roll_no 001: 13th",
      "Duplicate roll_no already exists: 002"
    ],
    "error_count": 3
  },
  "imported_count": 0,
  "skipped_count": 0
}
```

### Success Response Format
```json
{
  "success": true,
  "message": "Bulk import completed successfully",
  "validation_result": {
    "valid": true,
    "errors": []
  },
  "total_records": 100,
  "imported_count": 95,
  "skipped_count": 5
}
```

## Best Practices

### Data Preparation
1. **Clean your data**: Remove extra spaces, special characters, and ensure consistent formatting
2. **Verify uniqueness**: Ensure all roll numbers are unique before import
3. **Batch processing**: For very large datasets (>1000 records), consider splitting into smaller batches
4. **Backup**: Always backup existing data before performing bulk imports

### Performance Tips
1. **Use transactions**: The bulk import function automatically handles transactions
2. **Off-peak hours**: Perform large imports during off-peak hours
3. **Monitor progress**: For large imports, monitor database performance

### Security Considerations
1. **Access control**: Only faculty members should have access to bulk import functions
2. **Data validation**: Always validate data before importing
3. **Audit trail**: All imports are logged with timestamps and user information

## Troubleshooting

### Common Issues

**Issue**: "Duplicate roll_no already exists"
**Solution**: Check for existing students with the same roll number, or update existing records instead of importing

**Issue**: "Invalid standard for roll_no"
**Solution**: Ensure standard values exactly match the allowed values (case-sensitive)

**Issue**: "Missing required field"
**Solution**: Verify that all required columns are present and not empty

### Getting Help
If you encounter issues during bulk import:
1. Check the validation results for specific error messages
2. Verify your CSV format matches the template exactly
3. Test with a small sample dataset first
4. Contact system administrator for database-level issues

## Example Workflow

```sql
-- 1. Get template format
SELECT get_import_template();

-- 2. Validate your data first (dry run)
SELECT bulk_import_students('[
    {"roll_no": "001", "name": "John Doe", "standard": "10th", "class": "A"}
]'::jsonb, true);

-- 3. If validation passes, perform actual import
SELECT bulk_import_students('[
    {"roll_no": "001", "name": "John Doe", "standard": "10th", "class": "A"}
]'::jsonb, false);

-- 4. Verify the import
SELECT * FROM students WHERE roll_no = '001';
```

This completes the bulk import process for student data. Always test with small datasets before performing large imports.