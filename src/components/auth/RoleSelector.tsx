import React from 'react';
import { motion } from 'framer-motion';

interface RoleSelectorProps {
  selectedRole: string;
  onRoleChange: (role: 'faculty' | 'student' | 'parent') => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ selectedRole, onRoleChange }) => {
  const roles = [
    { id: 'faculty', label: 'Faculty', icon: '👨‍🏫', color: 'from-blue-500 to-indigo-600' },
    { id: 'student', label: 'Student', icon: '🎓', color: 'from-emerald-500 to-teal-600' },
    { id: 'parent', label: 'Parent', icon: '👨‍👩‍👧', color: 'from-purple-500 to-pink-600' }
  ];

  return (
    <div className="mb-8">
      <h3 className="text-white text-lg font-semibold mb-4 text-center">Select Your Role</h3>
      <div className="flex justify-center space-x-4">
        {roles.map((role) => (
          <motion.button
            key={role.id}
            type="button"
            onClick={() => onRoleChange(role.id as 'faculty' | 'student' | 'parent')}
            className={`
              relative px-6 py-4 rounded-2xl border-2 transition-all duration-300
              ${selectedRole === role.id
                ? 'border-white bg-white/20 shadow-lg'
                : 'border-white/30 bg-white/5 hover:bg-white/10'
              }
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">{role.icon}</div>
              <div className="text-white font-medium text-sm">{role.label}</div>
            </div>
            {selectedRole === role.id && (
              <motion.div
                className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-20"
                style={{ backgroundImage: `linear-gradient(135deg, ${role.color})` }}
                layoutId="roleSelector"
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default RoleSelector;