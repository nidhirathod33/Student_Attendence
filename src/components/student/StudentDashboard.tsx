import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, Bell } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import GlassCard from '../ui/GlassCard';
import AnimatedCounter from '../ui/AnimatedCounter';
import { supabase } from '../../lib/supabaseClient';

const StudentDashboard: React.FC = () => {
  const { user, profile } = useAuth();

  const studentName = user?.user_metadata?.name || profile?.name || 'Student';
  const rollNo = profile?.roll_no || 'N/A';
  const standard = profile?.standard || 'N/A';
  const studentClass = profile?.class || 'N/A';

  // State for attendance data
  const [attendanceData, setAttendanceData] = useState<
    { date: string; status: string }[]
  >([]);
  const [loadingAttendance, setLoadingAttendance] = useState(true);

  // Mock subject attendance data - you can replace this with real API later
  const subjectAttendance = [
    { subject: 'Mathematics', theory: 92, practical: 88, icon: '📘' },
    { subject: 'Science', theory: 85, practical: 80, icon: '🔬' },
    { subject: 'English', theory: 90, practical: 85, icon: '📖' },
    { subject: 'History', theory: 88, practical: 90, icon: '📜' },
  ];

  // Fetch attendance data from Supabase
  useEffect(() => {
    const fetchAttendance = async () => {
      if (!profile?.id) {
        setAttendanceData([]);
        setLoadingAttendance(false);
        return;
      }

      setLoadingAttendance(true);
      const { data, error } = await supabase
        .from('attendance')
        .select('date, status')
        .eq('student_id', profile.id)
        .order('date', { ascending: true });

      if (error) {
        console.error('Error fetching attendance:', error);
        setAttendanceData([]);
      } else {
        setAttendanceData(data || []);
      }
      setLoadingAttendance(false);
    };

    fetchAttendance();
  }, [profile]);

  // Calculate overall attendance
  const totalDays = attendanceData.length;
  const presentDays = attendanceData.filter((a) => a.status === 'present').length;
  const absentDays = totalDays - presentDays;
  const overallAttendance = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

  // Prepare pie chart data
  const pieData = [
    { name: 'Present', value: overallAttendance, color: '#10B981' },
    { name: 'Absent', value: 100 - overallAttendance, color: '#EF4444' },
  ];

  // Prepare bar chart data from subjectAttendance (mock data)
  const barData = subjectAttendance.map((sub) => ({
    subject: sub.subject.slice(0, 4),
    theory: sub.theory,
    practical: sub.practical,
  }));

  // Generate calendar data for last 30 days
  const generateCalendarData = () => {
    const data = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const record = attendanceData.find((a) => a.date === dateStr);
      data.push({
        date: dateStr,
        status: record ? record.status : 'absent',
        day: date.getDate(),
      });
    }
    return data;
  };

  const calendarData = generateCalendarData();

  const notifications = [
    { message: 'You were absent in Science (Practical) on Jan 15', type: 'warning' },
    { message: 'Great attendance this week! Keep it up!', type: 'success' },
    { message: 'Mathematics test scheduled for Jan 20', type: 'info' },
  ];

  if (loadingAttendance)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700">
        Loading attendance...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <GlassCard className="p-8">
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
              <div className="w-24 h-24 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-3xl text-white">
                🎓
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-3xl font-bold text-gray-800">{studentName}</h2>
                <p className="text-gray-600 text-lg">Roll No: {rollNo}</p>
                <p className="text-gray-600">
                  Class: {standard} {studentClass}
                </p>
              </div>
              <div className="flex-1" />
              <div className="text-center">
                <div className="text-4xl font-bold text-emerald-600 mb-2">
                  <AnimatedCounter value={overallAttendance} />%
                </div>
                <p className="text-gray-600">Overall Attendance</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Attendance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Attendance Overview</span>
              </h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                {pieData.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-gray-600">
                      {entry.name}: {entry.value}%
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Subject-wise Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Subject-wise Attendance
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis dataKey="subject" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Bar
                      dataKey="theory"
                      fill="#10B981"
                      name="Theory"
                      radius={[2, 2, 0, 0]}
                    />
                    <Bar
                      dataKey="practical"
                      fill="#06B6D4"
                      name="Practical"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-gray-600">Theory</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-500" />
                  <span className="text-gray-600">Practical</span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Subject Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Subject Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {subjectAttendance.map((subject, index) => (
              <GlassCard key={index} className="p-6">
                <div className="text-center">
                  <div className="text-4xl mb-4">{subject.icon}</div>
                  <h4 className="font-bold text-gray-800 mb-4">{subject.subject}</h4>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Theory</span>
                        <span>{subject.theory}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          className="bg-emerald-500 h-2 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${subject.theory}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Practical</span>
                        <span>{subject.practical}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          className="bg-cyan-500 h-2 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${subject.practical}%` }}
                          transition={{ duration: 1, delay: index * 0.1 + 0.2 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </motion.div>

        {/* Calendar Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Attendance Calendar (Last 30 Days)</span>
            </h3>
            <div className="grid grid-cols-10 gap-2">
              {calendarData.map((day, index) => (
                <motion.div
                  key={index}
                  className={`
                    w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium
                    ${day.status === 'present'
                      ? 'bg-green-500 text-white'
                      : 'bg-red-500 text-white'
                    }
                  `}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.02 }}
                  title={`${day.date} - ${day.status}`}
                >
                  {day.day}
                </motion.div>
              ))}
            </div>
            <div className="flex justify-center space-x-6 mt-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-gray-600 text-sm">Present</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-gray-600 text-sm">Absent</span>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
              <Bell className="w-5 h-5" />
              <span>Notifications</span>
            </h3>
            <div className="space-y-3">
              <div
                className={`p-4 rounded-xl border-l-4 bg-yellow-50 border-yellow-500 text-yellow-800`}
              >
                You were absent in Science (Practical) on Jan 15
              </div>
              <div
                className={`p-4 rounded-xl border-l-4 bg-green-50 border-green-500 text-green-800`}
              >
                Great attendance this week! Keep it up!
              </div>
              <div
                className={`p-4 rounded-xl border-l-4 bg-blue-50 border-blue-500 text-blue-800`}
              >
                Mathematics test scheduled for Jan 20
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;
