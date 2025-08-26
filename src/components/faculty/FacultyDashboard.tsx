import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, BookOpen, BarChart3 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { AttendanceSession, AttendanceData, Student } from '../../types/attendance';
import { subjects, standards, classes } from '../../data/mockData';
import GlassCard from '../ui/GlassCard';
import GradientButton from '../ui/GradientButton';
import AttendanceMarking from '../attendance/AttendanceMarking';
import AttendanceSummary from '../attendance/AttendanceSummary';

const FacultyDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'marking' | 'summary'>('dashboard');
  const [attendanceSession, setAttendanceSession] = useState<AttendanceSession | null>(null);
  const [savedAttendance, setSavedAttendance] = useState<AttendanceData>({});
  const [students, setStudents] = useState<Student[]>([]);
  
  // Form state for creating new attendance session
  const [sessionForm, setSessionForm] = useState({
    subject: '',
    standard: '',
    class: '',
    lecture_type: 'Theory' as 'Theory' | 'Practical',
    date: new Date().toISOString().split('T')[0]
  });

  const facultyName = user?.user_metadata?.name || profile?.name || 'Faculty';

  const handleStartAttendance = () => {
    if (!sessionForm.subject || !sessionForm.standard || !sessionForm.class) {
      alert('Please fill all required fields');
      return;
    }
     console.log('Starting attendance session with:', sessionForm);


    const session: AttendanceSession = {
      subject: sessionForm.subject,
      standard: sessionForm.standard,
      class: sessionForm.class,
      lecture_type: sessionForm.lecture_type,
      date: sessionForm.date
    };

    setAttendanceSession(session);
    setCurrentView('marking');
  };

  const handleAttendanceComplete = ({
    session,
    attendance,
    students
  }: {
    session: AttendanceSession;
    attendance: AttendanceData;
    students: Student[];
  }) => {
    setAttendanceSession(session);
    setSavedAttendance(attendance);
    setStudents(students);
    setCurrentView('summary');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {currentView === 'dashboard' && (
        <div className="p-4">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Welcome Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <GlassCard className="p-8">
                <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-3xl text-white">
                    👨‍🏫
                  </div>
                  <div className="text-center md:text-left">
                    <h1 className="text-3xl font-bold text-gray-800">Welcome, {facultyName}!</h1>
                    <p className="text-gray-600 text-lg">Faculty Dashboard</p>
                    <p className="text-gray-500">
                      {new Date().toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div className="flex-1" />
                  <div className="text-center">
                    <div className="text-4xl mb-2">📅</div>
                    <p className="text-gray-600">Ready to mark attendance</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            {/* Attendance Setup Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <GlassCard className="p-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Setup Attendance Session</h2>
                  <p className="text-gray-600">Configure your class details to start marking attendance</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {/* Subject Selection */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Subject
                    </label>
                    <select
                      value={sessionForm.subject}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/50 border border-white/20 
                               text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 
                               focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select Subject</option>
                      {subjects.map(subject => (
                        <option key={subject.id} value={subject.name}>
                          {subject.icon} {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Standard Selection */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Standard
                    </label>
                    <select
                      value={sessionForm.standard}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, standard: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/50 border border-white/20 
                               text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 
                               focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select Standard</option>
                      {standards.map(std => (
                        <option key={std} value={std}>{std}</option>
                      ))}
                    </select>
                  </div>

                  {/* Class Selection */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Class
                    </label>
                    <div className="flex space-x-2">
                      {classes.map(cls => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => setSessionForm(prev => ({ ...prev, class: cls }))}
                          className={`
                            flex-1 py-3 rounded-xl font-medium transition-all duration-300
                            ${sessionForm.class === cls
                              ? 'bg-blue-500 text-white shadow-lg'
                              : 'bg-white/50 text-gray-700 hover:bg-white/70'
                            }
                          `}
                        >
                          {cls}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Lecture Type */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Lecture Type
                    </label>
                    <div className="flex space-x-2">
                      {(['Theory', 'Practical'] as const).map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setSessionForm(prev => ({ ...prev, lecture_type: type }))}
                          className={`
                            flex-1 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2
                            ${sessionForm.lecture_type === type
                              ? 'bg-indigo-500 text-white shadow-lg'
                              : 'bg-white/50 text-gray-700 hover:bg-white/70'
                            }
                          `}
                        >
                          <span>{type === 'Theory' ? '📝' : '⚙️'}</span>
                          <span>{type}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      value={sessionForm.date}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/50 border border-white/20 
                               text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 
                               focus:border-transparent transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Start Attendance Button */}
                <div className="text-center">
                  <GradientButton
                    onClick={handleStartAttendance}
                    size="lg"
                    className="flex items-center space-x-3 mx-auto px-12 py-4"
                  >
                    <Users className="w-6 h-6" />
                    <span className="text-lg">Start Attendance</span>
                  </GradientButton>
                </div>
              </GlassCard>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <GlassCard className="p-6 text-center">
                <div className="text-4xl mb-3">📚</div>
                <div className="text-2xl font-bold text-gray-800 mb-2">{subjects.length}</div>
                <div className="text-gray-600">Available Subjects</div>
              </GlassCard>

              <GlassCard className="p-6 text-center">
                <div className="text-4xl mb-3">🎓</div>
                <div className="text-2xl font-bold text-gray-800 mb-2">{standards.length}</div>
                <div className="text-gray-600">Standards</div>
              </GlassCard>

              <GlassCard className="p-6 text-center">
                <div className="text-4xl mb-3">🏫</div>
                <div className="text-2xl font-bold text-gray-800 mb-2">{classes.length}</div>
                <div className="text-gray-600">Classes</div>
              </GlassCard>
            </motion.div>
          </div>
        </div>
      )}

      {currentView === 'marking' && attendanceSession && (
        <AttendanceMarking
          session={attendanceSession}
          onComplete={handleAttendanceComplete}
          onBack={() => setCurrentView('dashboard')}
        />
      )}

      {currentView === 'summary' && attendanceSession && (
        <AttendanceSummary
          session={attendanceSession}
          students={students}
          attendance={savedAttendance}
          onBack={() => setCurrentView('dashboard')}
        />
      )}
    </div>
  );
};

export default FacultyDashboard;
