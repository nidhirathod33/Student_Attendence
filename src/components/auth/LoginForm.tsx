import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { standards, classes } from '../../data/mockData';
import GlassCard from '../ui/GlassCard';
import GradientButton from '../ui/GradientButton';
import RoleSelector from './RoleSelector';

interface LoginFormProps {
  onToggleForm: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onToggleForm }) => {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<'faculty' | 'student' | 'parent'>('faculty');
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    rollNo: '',
    standard: '',
    class: '',
    studentRollNo: '',
    password: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: Record<string, string> = {};
    
    if (selectedRole === 'faculty') {
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.password) newErrors.password = 'Password is required';
    } else if (selectedRole === 'student') {
      if (!formData.rollNo) newErrors.rollNo = 'Roll number is required';
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.standard) newErrors.standard = 'Standard is required';
      if (!formData.class) newErrors.class = 'Class is required';
      if (!formData.password) newErrors.password = 'Password is required';
    } else if (selectedRole === 'parent') {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.studentRollNo) newErrors.studentRollNo = 'Student roll number is required';
      if (!formData.password) newErrors.password = 'Password is required';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      // Mock login - in real app, you'd validate against backend
      const user = {
        id: '1',
        role: selectedRole,
        name: formData.name || 'Faculty User',
        email: formData.email,
        rollNo: formData.rollNo,
        standard: formData.standard,
        class: formData.class,
        studentRollNo: formData.studentRollNo
      };
      
      login(user);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors(prev => ({
        ...prev,
        [e.target.name]: ''
      }));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      <GlassCard className="p-8 w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-white/70">Sign in to your account</p>
        </div>

        <RoleSelector selectedRole={selectedRole} onRoleChange={setSelectedRole} />

        <form onSubmit={handleSubmit} className="space-y-6">
          {selectedRole === 'faculty' && (
            <>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                           text-white placeholder-white/50 focus:outline-none focus:ring-2 
                           focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm mt-1"
                  >
                    {errors.email}
                  </motion.p>
                )}
              </div>
            </>
          )}

          {selectedRole === 'student' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    name="rollNo"
                    value={formData.rollNo}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                             text-white placeholder-white/50 focus:outline-none focus:ring-2 
                             focus:ring-emerald-500 focus:border-transparent transition-all duration-300"
                    placeholder="001"
                  />
                  {errors.rollNo && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-1"
                    >
                      {errors.rollNo}
                    </motion.p>
                  )}
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                             text-white placeholder-white/50 focus:outline-none focus:ring-2 
                             focus:ring-emerald-500 focus:border-transparent transition-all duration-300"
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-1"
                    >
                      {errors.name}
                    </motion.p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Standard
                  </label>
                  <select
                    name="standard"
                    value={formData.standard}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                             text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 
                             focus:border-transparent transition-all duration-300"
                  >
                    <option value="" className="bg-gray-800">Select Standard</option>
                    {standards.map(std => (
                      <option key={std} value={std} className="bg-gray-800">{std}</option>
                    ))}
                  </select>
                  {errors.standard && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-1"
                    >
                      {errors.standard}
                    </motion.p>
                  )}
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Class
                  </label>
                  <div className="flex space-x-2">
                    {classes.map(cls => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, class: cls }))}
                        className={`
                          flex-1 py-3 rounded-xl font-medium transition-all duration-300
                          ${formData.class === cls
                            ? 'bg-emerald-500 text-white shadow-lg'
                            : 'bg-white/10 text-white/70 hover:bg-white/20'
                          }
                        `}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                  {errors.class && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-1"
                    >
                      {errors.class}
                    </motion.p>
                  )}
                </div>
              </div>
            </>
          )}

          {selectedRole === 'parent' && (
            <>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                           text-white placeholder-white/50 focus:outline-none focus:ring-2 
                           focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="Enter your name"
                />
                {errors.name && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm mt-1"
                  >
                    {errors.name}
                  </motion.p>
                )}
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Student Roll Number
                </label>
                <input
                  type="text"
                  name="studentRollNo"
                  value={formData.studentRollNo}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                           text-white placeholder-white/50 focus:outline-none focus:ring-2 
                           focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="Enter student's roll number"
                />
                {errors.studentRollNo && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm mt-1"
                  >
                    {errors.studentRollNo}
                  </motion.p>
                )}
              </div>
            </>
          )}

          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                       text-white placeholder-white/50 focus:outline-none focus:ring-2 
                       focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              placeholder="Enter your password"
            />
            {errors.password && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm mt-1"
              >
                {errors.password}
              </motion.p>
            )}
          </div>

          <GradientButton
            type="submit"
            className="w-full"
            variant={selectedRole === 'faculty' ? 'primary' : selectedRole === 'student' ? 'success' : 'primary'}
          >
            Sign In
          </GradientButton>
        </form>

        <div className="mt-6 text-center">
          <p className="text-white/70">
            Don't have an account?{' '}
            <button
              onClick={onToggleForm}
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-300"
            >
              Sign up
            </button>
          </p>
        </div>
      </GlassCard>
    </motion.div>
  );
};

export default LoginForm;