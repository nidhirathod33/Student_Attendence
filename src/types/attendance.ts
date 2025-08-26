export interface Student {
  id: string;
  roll_no: string;
  name: string;
  class: string;
  standard: string;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  session_subject: string;
  session_date: string;
  lecture_type: "Theory" | "Practical";
  status: "present" | "absent";
}

export interface AttendanceSession {
  subject: string;
  date: string;
  lecture_type: "Theory" | "Practical";
  standard: string;
  class: string;
}

export interface AttendanceData {
  [studentId: string]: boolean; // true = present, false = absent
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  percentage: number;
}
