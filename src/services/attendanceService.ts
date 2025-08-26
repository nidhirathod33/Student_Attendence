import { supabase } from '../lib/supabaseClient';
import { Student, AttendanceRecord, AttendanceSession } from '../types/attendance';

export class AttendanceService {
  // Fetch students by class and standard
  static async getStudents(standard?: string, studentClass?: string): Promise<Student[]> {
    try {
      let query = supabase
        .from('students')
        .select('*')
        .order('roll_no');

      if (standard) {
        query = query.eq('standard', standard);
      }
      if (studentClass) {
        query = query.eq('class', studentClass);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching students:', error);
        throw new Error(`Failed to fetch students: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getStudents:', error);
      throw error;
    }
  }

  // Save attendance records
  static async saveAttendance(
    session: AttendanceSession,
    attendanceData: { [studentId: string]: boolean }
  ): Promise<void> {
    try {
      const attendanceRecords = Object.entries(attendanceData).map(([studentId, isPresent]) => ({
        student_id: studentId,
        session_subject: session.subject,
        session_date: session.date,
        lecture_type: session.lecture_type,
        status: isPresent ? 'present' : 'absent'
      }));

      const { error } = await supabase
        .from('attendance')
        .insert(attendanceRecords);

      if (error) {
        console.error('Error saving attendance:', error);
        throw new Error(`Failed to save attendance: ${error.message}`);
      }
    } catch (error) {
      console.error('Error in saveAttendance:', error);
      throw error;
    }
  }

  // Get attendance records for a specific session
  static async getAttendanceBySession(
    subject: string,
    date: string,
    lectureType: string,
    standard?: string,
    studentClass?: string
  ): Promise<AttendanceRecord[]> {
    try {
      let query = supabase
        .from('attendance')
        .select(`
          *,
          students!inner(standard, class)
        `)
        .eq('session_subject', subject)
        .eq('session_date', date)
        .eq('lecture_type', lectureType);

      if (standard) {
        query = query.eq('students.standard', standard);
      }
      if (studentClass) {
        query = query.eq('students.class', studentClass);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching attendance:', error);
        throw new Error(`Failed to fetch attendance: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getAttendanceBySession:', error);
      throw error;
    }
  }

  // Get attendance summary for a student
  static async getStudentAttendanceSummary(studentId: string): Promise<AttendanceRecord[]> {
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', studentId)
        .order('session_date', { ascending: false });

      if (error) {
        console.error('Error fetching student attendance:', error);
        throw new Error(`Failed to fetch student attendance: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getStudentAttendanceSummary:', error);
      throw error;
    }
  }

  // Get overall attendance statistics
  static async getAttendanceStats(
    standard?: string,
    studentClass?: string,
    subject?: string
  ): Promise<{ present: number; absent: number; total: number; percentage: number }> {
    try {
      let query = supabase
        .from('attendance')
        .select(`
          status,
          students!inner(standard, class)
        `);

      if (standard) {
        query = query.eq('students.standard', standard);
      }
      if (studentClass) {
        query = query.eq('students.class', studentClass);
      }
      if (subject) {
        query = query.eq('session_subject', subject);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching attendance stats:', error);
        throw new Error(`Failed to fetch attendance stats: ${error.message}`);
      }

      const total = data?.length || 0;
      const present = data?.filter(record => record.status === 'present').length || 0;
      const absent = total - present;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      return { present, absent, total, percentage };
    } catch (error) {
      console.error('Error in getAttendanceStats:', error);
      throw error;
    }
  }
}