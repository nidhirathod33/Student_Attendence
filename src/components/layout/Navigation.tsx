import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { BookOpen, LogOut, User, Menu, X } from 'lucide-react';
import GradientButton from '../ui/GradientButton';

const Navigation: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const userRole = user?.user_metadata?.role || profile?.role;
  const userName = user?.user_metadata?.name || profile?.name;
  const userEmail = user?.email;

  const getRoleColor = () => {
    switch (userRole) {
      case 'faculty':
        return 'from-blue-500 to-indigo-600';
      case 'student':
        return 'from-emerald-500 to-teal-600';
      case 'parent':
        return 'from-purple-500 to-pink-600';
      default:
        return 'from-blue-500 to-indigo-600';
    }
  };

  const getRoleIcon = () => {
    switch (userRole) {
      case 'faculty':
        return '👨‍🏫';
      case 'student':
        return '🎓';
      case 'parent':
        return '👨‍👩‍👧';
      default:
        return '👤';
    }
  };

  return (
    <motion.nav
      className="bg-white/10 backdrop-blur-xl border-b border-white/20 sticky top-0 z-50"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.05 }}
          >
            <div className={`p-2 rounded-xl bg-gradient-to-r ${getRoleColor()}`}>
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">AttendanceHub</h1>
              <p className="text-xs text-white/70 capitalize">{userRole} Portal</p>
            </div>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-white/10">
              <span className="text-2xl">{getRoleIcon()}</span>
              <div>
                <p className="text-white font-medium">{userName}</p>
                <p className="text-white/70 text-sm">
                  {userRole === 'student' 
                    ? `${profile?.roll_no} - ${profile?.standard} ${profile?.class}`
                    : userRole === 'parent'
                    ? `Parent of ${profile?.linked_student_roll}`
                    : userEmail
                  }
                </p>
              </div>
            </div>

            <GradientButton
              onClick={signOut}
              variant="secondary"
              size="sm"
              className="flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </GradientButton>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <motion.div
          className={`md:hidden ${isMobileMenuOpen ? 'block' : 'hidden'}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ 
            opacity: isMobileMenuOpen ? 1 : 0, 
            height: isMobileMenuOpen ? 'auto' : 0 
          }}
          transition={{ duration: 0.3 }}
        >
          <div className="pb-4 space-y-4">
            <div className="flex items-center space-x-3 p-4 rounded-xl bg-white/10">
              <span className="text-2xl">{getRoleIcon()}</span>
              <div>
                <p className="text-white font-medium">{userName}</p>
                <p className="text-white/70 text-sm">
                  {userRole === 'student' 
                    ? `${profile?.roll_no} - ${profile?.standard} ${profile?.class}`
                    : userRole === 'parent'
                    ? `Parent of ${profile?.linked_student_roll}`
                    : userEmail
                  }
                </p>
              </div>
            </div>

            <GradientButton
              onClick={signOut}
              variant="secondary"
              className="w-full flex items-center justify-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </GradientButton>
          </div>
        </motion.div>
      </div>
    </motion.nav>
  );
};

export default Navigation;