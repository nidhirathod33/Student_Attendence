import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Save, Users, Calendar, BookOpen } from 'lucide-react';
import { AttendanceService } from '../../services/attendanceService';
import { Student, AttendanceSession, AttendanceData } from '../../types/attendance';
import GlassCard from '../ui/GlassCard';
import GradientButton from '../ui/GradientButton';
import ToggleSwitch from '../ui/ToggleSwitch';
import AnimatedCounter from '../ui/AnimatedCounter';

interface AttendanceMarkingProps {
  session: AttendanceSession;
  onComplete: (data: {
    session: AttendanceSession;
    attendance: AttendanceData;
    students: Student[];
  }) => void;
  onBack: () => void;
}

const AttendanceMarking: React.FC<AttendanceMarkingProps> = ({
  session,
  onComplete,
  onBack
}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents();
  }, [session.standard, session.class]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const studentsData = await AttendanceService.getStudents(
        session.standard,
        session.class
      );
      
      setStudents(studentsData);
      
      // Initialize attendance with all students present by default
      const initialAttendance: AttendanceData = {};
      studentsData.forEach(student => {
        initialAttendance[student.id] = true; // Default to present
      });
      setAttendance(initialAttendance);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (studentId: string) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: !prev[studentId]
    }));
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      setError(null);

      await AttendanceService.saveAttendance(session, attendance);
      
      // Call onComplete with the data
      onComplete({
        session,
        attendance,
        students
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const absentCount = students.length - presentCount;
  const attendancePercentage = students.length > 0 
    ? Math.round((presentCount / students.length) * 100) 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 flex items-center justify-center">
        <GlassCard className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading students...</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <button
                onClick={onBack}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </button>
              
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800">Mark Attendance</h2>
                <div className="flex items-center justify-center space-x-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{session.subject}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>📚</span>
                    <span>{session.standard} {session.class}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>{session.lecture_type === 'Theory' ? '📝' : '⚙️'}</span>
                    <span>{session.lecture_type}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(session.date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-gray-600" />
                <span className="text-gray-600">{students.length} Students</span>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <GlassCard className="p-4 bg-red-50 border-red-200">
                <p className="text-red-600 text-center">{error}</p>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Student List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <GlassCard className="overflow-hidden">
            <div className="p-6 border-b border-white/20">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Student Attendance</h3>
              
              {/* Desktop Table */}
              <div className="hidden md:block">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Roll No</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Student Name</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-700">Attendance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student, index) => (
                        <tr 
                          key={student.id} 
                          className="border-b border-white/10 hover:bg-white/5 transition-colors"
                        >
                          <motion.td
                            className="py-4 px-4 font-medium text-gray-800"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                          >
                            {student.roll_no}
                          </motion.td>
                          <motion.td
                            className="py-4 px-4 text-gray-700"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 + 0.05 }}
                          >
                            {student.name}
                          </motion.td>
                          <motion.td
                            className="py-4 px-4 text-center"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 + 0.1 }}
                          >
                            <div className="flex justify-center">
                              <ToggleSwitch
                                checked={attendance[student.id] || false}
                                onChange={() => toggleAttendance(student.id)}
                              />
                            </div>
                          </motion.td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {students.map((student, index) => (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="bg-white/20 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h4 className="font-medium text-gray-800">{student.name}</h4>
                      <p className="text-sm text-gray-600">Roll No: {student.roll_no}</p>
                    </div>
                    <ToggleSwitch
                      checked={attendance[student.id] || false}
                      onChange={() => toggleAttendance(student.id)}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Sticky Footer with Stats */}
        <motion.div
          className="sticky bottom-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <GlassCard className="p-6">
            <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
              {/* Stats */}
              <div className="flex space-x-8">
                <div className="text-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">✅</span>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        <AnimatedCounter value={presentCount} />
                      </div>
                      <div className="text-sm text-gray-600">Present</div>
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">❌</span>
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        <AnimatedCounter value={absentCount} />
                      </div>
                      <div className="text-sm text-gray-600">Absent</div>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">📊</span>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        <AnimatedCounter value={attendancePercentage} />%
                      </div>
                      <div className="text-sm text-gray-600">Attendance</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <GradientButton
                onClick={handleSubmit}
                disabled={saving}
                size="lg"
                className="flex items-center space-x-3"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Saving...' : 'Submit Attendance'}</span>
              </GradientButton>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default AttendanceMarking;
