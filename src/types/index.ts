export interface User {
  id: string;
  role: "faculty" | "student" | "parent";
  name: string;
  email?: string;
  rollNo?: string;
  standard?: string;
  class?: string;
  studentRollNo?: string; // for parents
}

export interface AttendanceRecord {
  id: string;
  studentRollNo: string;
  studentName: string;
  subject: string;
  standard: string;
  class: string;
  lectureType: "theory" | "practical";
  status: "present" | "absent";
  date: string;
  markedBy: string;
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
}

export interface Student {
  rollNo: string;
  name: string;
  standard: string;
  class: string;
}
