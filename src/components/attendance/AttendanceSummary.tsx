import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, BarChart3, PieChart } from 'lucide-react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { AttendanceSession, AttendanceData, Student } from '../../types/attendance';
import GlassCard from '../ui/GlassCard';
import GradientButton from '../ui/GradientButton';
import AnimatedCounter from '../ui/AnimatedCounter';

interface AttendanceSummaryProps {
  session: AttendanceSession;
  students: Student[];
  attendance: AttendanceData;
  onBack: () => void;
}

const AttendanceSummary: React.FC<AttendanceSummaryProps> = ({
  session,
  students,
  attendance,
  onBack
}) => {
  const presentCount = Object.values(attendance).filter(Boolean).length;
  const absentCount = students.length - presentCount;
  const attendancePercentage = students.length
    ? Math.round((presentCount / students.length) * 100)
    : 0;

  const pieData = [
    { name: 'Present', value: presentCount, color: '#10B981' },
    { name: 'Absent', value: absentCount, color: '#EF4444' }
  ];

  const barData = [
    { name: 'Present', count: presentCount, fill: '#10B981' },
    { name: 'Absent', count: absentCount, fill: '#EF4444' }
  ];

  const handleDownload = (format: 'excel' | 'pdf') => {
    // Mock download - in real app, you'd generate and download the file
    console.log(`Downloading ${format} report...`);
    
    // Create CSV data for download
    const csvData = students.map(student => ({
      roll_no: student.roll_no,
      name: student.name,
      status: attendance[student.id] ? 'Present' : 'Absent'
    }));
    
    const csvContent = [
      ['Roll No', 'Name', 'Status'],
      ...csvData.map(row => [row.roll_no, row.name, row.status])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
 a.download = `attendance_${session.subject}_${session.session_date}.csv`;

    a.click();
    window.URL.revokeObjectURL(url);
  };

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
                <h2 className="text-2xl font-bold text-gray-800">Attendance Summary</h2>
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                  <span>📘 {session.subject}</span>
                  <span>📚 {session.standard} {session.class}</span>
                  <span>{session.lecture_type === 'Theory' ? '📝' : '⚙️'} {session.lecture_type}</span>
              <span>📅 {new Date(session.date).toLocaleDateString()}</span>

                </div>
              </div>

              <div className="flex space-x-2">
                <GradientButton
                  onClick={() => handleDownload('excel')}
                  variant="success"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>CSV</span>
                </GradientButton>
                <GradientButton
                  onClick={() => handleDownload('pdf')}
                  variant="danger"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>PDF</span>
                </GradientButton>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-2">👥</div>
            <div className="text-3xl font-bold text-gray-800 mb-2">
              <AnimatedCounter value={students.length} />
            </div>
            <div className="text-gray-600">Total Students</div>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold text-green-600 mb-2">
              <AnimatedCounter value={presentCount} />
            </div>
            <div className="text-gray-600">Present</div>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-2">❌</div>
            <div className="text-3xl font-bold text-red-600 mb-2">
              <AnimatedCounter value={absentCount} />
            </div>
            <div className="text-gray-600">Absent</div>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              <AnimatedCounter value={attendancePercentage} />%
            </div>
            <div className="text-gray-600">Attendance Rate</div>
          </GlassCard>
        </motion.div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <PieChart className="w-5 h-5" />
                <span>Attendance Distribution</span>
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                {pieData.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-gray-600">{entry.name}: {entry.value}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Bar Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>Attendance Comparison</span>
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                    <XAxis dataKey="name" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.9)',
                        border: 'none',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Student List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Student Details</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Roll No</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => (
                    <motion.tr
                      key={student.id}
                      className="border-b border-white/10"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className="py-3 px-4 font-medium text-gray-800">
                        {student.roll_no}
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {student.name}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`
                            px-3 py-1 rounded-full text-sm font-medium
                            ${attendance[student.id]
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                            }
                          `}
                        >
                          {attendance[student.id] ? 'Present' : 'Absent'}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>

        {/* Success Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <GlassCard className="p-6 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Attendance Submitted Successfully!
            </h3>
            <p className="text-gray-600 mb-6">
              Attendance for {session.subject} - {session.standard} {session.class} has been recorded.
            </p>
            <div className="flex justify-center space-x-4">
              <GradientButton onClick={onBack} size="lg">
                Mark Another Class
              </GradientButton>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default AttendanceSummary;