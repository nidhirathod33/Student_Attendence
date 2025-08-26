import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedBackground from '../ui/AnimatedBackground';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);

  const toggleForm = () => {
    setIsLogin(!isLogin);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <AnimatedBackground />
      
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
      >
        <AnimatePresence mode="wait">
          {isLogin ? (
            <LoginForm key="login" onToggleForm={toggleForm} />
          ) : (
            <SignupForm key="signup" onToggleForm={toggleForm} />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default AuthPage;