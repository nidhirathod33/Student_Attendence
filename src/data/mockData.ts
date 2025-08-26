import { Subject, Student, AttendanceRecord } from '../types';

export const subjects: Subject[] = [
  { id: '1', name: 'Mathematics', icon: '📘' },
  { id: '2', name: 'Science', icon: '🔬' },
  { id: '3', name: 'English', icon: '📖' },
  { id: '4', name: 'History', icon: '📜' },
  { id: '5', name: 'Geography', icon: '🌍' },
  { id: '6', name: 'Physics', icon: '⚛️' },
  { id: '7', name: 'Chemistry', icon: '🧪' },
  { id: '8', name: 'Biology', icon: '🧬' },
];

export const standards = [
  '1st', '2nd', '3rd', '4th', '5th', '6th', 
  '7th', '8th', '9th', '10th', '11th', '12th'
];

export const classes = ['A', 'B', 'C', 'D'];

export const students: Student[] = [
  { rollNo: '001', name: 'Alice Johnson', standard: '10th', class: 'A' },
  { rollNo: '002', name: 'Bob Smith', standard: '10th', class: 'A' },
  { rollNo: '003', name: 'Charlie Brown', standard: '10th', class: 'A' },
  { rollNo: '004', name: 'Diana Ross', standard: '10th', class: 'A' },
  { rollNo: '005', name: 'Edward Wilson', standard: '10th', class: 'A' },
  { rollNo: '006', name: 'Fiona Davis', standard: '10th', class: 'A' },
  { rollNo: '007', name: 'George Miller', standard: '10th', class: 'A' },
  { rollNo: '008', name: 'Hannah Lee', standard: '10th', class: 'A' },
];

// Mock attendance data
export const attendanceRecords: AttendanceRecord[] = [
  {
    id: '1',
    studentRollNo: '001',
    studentName: 'Alice Johnson',
    subject: 'Mathematics',
    standard: '10th',
    class: 'A',
    lectureType: 'theory',
    status: 'present',
    date: '2024-01-15',
    markedBy: 'faculty1'
  },
  {
    id: '2',
    studentRollNo: '001',
    studentName: 'Alice Johnson',
    subject: 'Science',
    standard: '10th',
    class: 'A',
    lectureType: 'practical',
    status: 'absent',
    date: '2024-01-14',
    markedBy: 'faculty1'
  },
  // Add more mock data as needed
];