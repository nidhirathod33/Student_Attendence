import React from 'react';
import { motion } from 'framer-motion';
import { User, Download, AlertTriangle, TrendingDown, Calendar } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import GlassCard from '../ui/GlassCard';
import GradientButton from '../ui/GradientButton';
import AnimatedCounter from '../ui/AnimatedCounter';

const ParentDashboard: React.FC = () => {
  const { user, profile } = useAuth();

  const parentName = user?.user_metadata?.name || profile?.name || 'Parent';
  const linkedStudentRoll = profile?.linked_student_roll || 'N/A';

  // Mock data for child's attendance - in real app, this would come from API
  const childData = {
    name: 'Alice Johnson',
    rollNo: linkedStudentRoll,
    standard: '10th',
    class: 'A',
    overallAttendance: 82
  };

  const subjectAttendance = [
    { subject: 'Mathematics', theory: 85, practical: 80, icon: '📘' },
    { subject: 'Science', theory: 78, practical: 75, icon: '🔬' },
    { subject: 'English', theory: 88, practical: 85, icon: '📖' },
    { subject: 'History', theory: 80, practical: 82, icon: '📜' },
  ];

  const pieData = [
    { name: 'Present', value: 82, color: '#10B981' },
    { name: 'Absent', value: 18, color: '#EF4444' }
  ];

  const barData = subjectAttendance.map(sub => ({
    subject: sub.subject.slice(0, 4),
    theory: sub.theory,
    practical: sub.practical
  }));

  const absentDates = [
    { date: '2024-01-15', subject: 'Science', type: 'Practical' },
    { date: '2024-01-12', subject: 'Mathematics', type: 'Theory' },
    { date: '2024-01-10', subject: 'English', type: 'Theory' },
    { date: '2024-01-08', subject: 'History', type: 'Practical' },
  ];

  const alerts = [
    { message: 'Alice has been absent 3 times this week in Science', severity: 'high' },
    { message: 'Overall attendance dropped below 85%', severity: 'medium' },
    { message: 'Consistent attendance in Mathematics - Great job!', severity: 'low' }
  ];

  const handleDownloadReport = () => {
    // Mock download - in real app, you'd generate and download the file
    console.log('Downloading attendance report...');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Child Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <GlassCard className="p-8">
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-3xl text-white">
                👧
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-3xl font-bold text-gray-800">{childData.name}</h2>
                <p className="text-gray-600 text-lg">Roll No: {childData.rollNo}</p>
                <p className="text-gray-600">Class: {childData.standard} {childData.class}</p>
                <p className="text-sm text-gray-500 mt-1">Parent: {parentName}</p>
              </div>
              <div className="flex-1" />
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  <AnimatedCounter value={childData.overallAttendance} />%
                </div>
                <p className="text-gray-600">Overall Attendance</p>
                {childData.overallAttendance < 85 && (
                  <div className="flex items-center justify-center space-x-1 mt-2 text-red-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm">Below Target</span>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-3">📚</div>
            <div className="text-2xl font-bold text-gray-800 mb-2">4</div>
            <div className="text-gray-600 text-sm">Subjects Enrolled</div>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-3">✅</div>
            <div className="text-2xl font-bold text-green-600 mb-2">
              <AnimatedCounter value={164} />
            </div>
            <div className="text-gray-600 text-sm">Days Present</div>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-3">❌</div>
            <div className="text-2xl font-bold text-red-600 mb-2">
              <AnimatedCounter value={36} />
            </div>
            <div className="text-gray-600 text-sm">Days Absent</div>
          </GlassCard>

          <GlassCard className="p-6 text-center">
            <div className="text-4xl mb-3">🎯</div>
            <div className="text-2xl font-bold text-blue-600 mb-2">85%</div>
            <div className="text-gray-600 text-sm">Target Attendance</div>
          </GlassCard>
        </motion.div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Attendance Summary</h3>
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
                    <span className="text-gray-600">{entry.name}: {entry.value}%</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Subject-wise Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Subject-wise Performance</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis dataKey="subject" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Bar dataKey="theory" fill="#8B5CF6" name="Theory" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="practical" fill="#EC4899" name="Practical" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                  <span className="text-gray-600">Theory</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-pink-500" />
                  <span className="text-gray-600">Practical</span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Absent Log and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Absent Log */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Recent Absences</span>
              </h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {absentDates.map((record, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center justify-between p-3 bg-red-50 rounded-xl border-l-4 border-red-500"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <div>
                      <p className="font-medium text-red-800">{record.subject}</p>
                      <p className="text-sm text-red-600">{record.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-red-800">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Alerts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5" />
                <span>Alerts & Insights</span>
              </h3>
              <div className="space-y-3">
                {alerts.map((alert, index) => (
                  <motion.div
                    key={index}
                    className={`
                      p-4 rounded-xl border-l-4
                      ${alert.severity === 'high' 
                        ? 'bg-red-50 border-red-500 text-red-800' 
                        : alert.severity === 'medium'
                        ? 'bg-yellow-50 border-yellow-500 text-yellow-800'
                        : 'bg-green-50 border-green-500 text-green-800'
                      }
                    `}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <div className="flex items-start space-x-2">
                      <div className="text-lg">
                        {alert.severity === 'high' ? '🚨' : alert.severity === 'medium' ? '⚠️' : '✅'}
                      </div>
                      <p className="text-sm">{alert.message}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Download Report */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <GlassCard className="p-6 text-center">
            <div className="mb-4">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Detailed Attendance Report</h3>
              <p className="text-gray-600">
                Download a comprehensive report of {childData.name}'s attendance record
              </p>
            </div>
            
            <GradientButton
              onClick={handleDownloadReport}
              size="lg"
              className="flex items-center space-x-3 mx-auto"
              variant="primary"
            >
              <Download className="w-5 h-5" />
              <span>Download Report (PDF)</span>
            </GradientButton>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default ParentDashboard;