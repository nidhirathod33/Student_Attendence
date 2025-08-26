import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { standards, classes } from "../../data/mockData";
import GlassCard from "../ui/GlassCard";
import GradientButton from "../ui/GradientButton";
import RoleSelector from "./RoleSelector";

const AuthForm = () => {
  console.log("Authform");
  const { signUp, signIn, signOut, user, loading, error } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [selectedRole, setSelectedRole] = useState("faculty");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    rollNo: "",
    standard: "",
    className: "",
    studentRollNo: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔹 Helper: normalize error messages
  const getErrorMessage = (err) => {
    if (!err) return "";
    if (typeof err === "string") return err;
    return err.message || "An error occurred";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log(`Field changed → ${name}:`, value);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // 🔹 Validate form
  const validateForm = () => {
    const errors = {};
    console.log("Validating form...", formData);

    if (!formData.email) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      errors.email = "Email is invalid";

    if (!formData.password) errors.password = "Password is required";
    else if (formData.password.length < 6)
      errors.password = "Password must be at least 6 characters";

    if (!isLogin) {
      if (!formData.name) errors.name = "Name is required";
      if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match";
      }

      if (selectedRole === "student") {
        if (!formData.rollNo) errors.rollNo = "Roll number is required";
        if (!formData.standard) errors.standard = "Standard is required";
        if (!formData.className) errors.className = "Class is required";
      } else if (selectedRole === "parent") {
        if (!formData.studentRollNo)
          errors.studentRollNo = "Student roll number is required";
      }
    }

    console.log("Validation result:", errors);
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 🔹 Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    console.log("Form submit triggered, isLogin:", isLogin);

    if (!validateForm()) {
      console.warn("Form validation failed");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isLogin) {
        console.log("Attempting signIn with:", formData.email);
        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          console.error("signIn failed:", error);
          setSubmitError(getErrorMessage(error));
        } else {
          console.log("signIn successful");
        }
      } else {
        const userData = {
          role: selectedRole,
          name: formData.name,
          ...(selectedRole === "student" && {
            rollNo: formData.rollNo,
            standard: formData.standard,
            class: formData.className,
          }),
          ...(selectedRole === "parent" && {
            studentRollNo: formData.studentRollNo,
          }),
        };

        console.log("Attempting signUp with:", {
          email: formData.email,
          role: selectedRole,
          userData,
        });

        const { error } = await signUp(
          formData.email,
          formData.password,
          userData
        );
        if (error) {
          console.error("signUp failed:", error);
          setSubmitError(getErrorMessage(error));
        } else {
          console.log("signUp successful");
        }
      }
    } catch (err) {
      console.error("Unexpected error during submit:", err);
      setSubmitError("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleForm = () => {
    console.log("Toggling form, wasLogin:", isLogin, "→ now:", !isLogin);
    setIsLogin(!isLogin);
    setFormData({
      email: "",
      password: "",
      confirmPassword: "",
      name: "",
      rollNo: "",
      standard: "",
      className: "",
      studentRollNo: "",
    });
    setFormErrors({});
    setSubmitError("");
  };

  // 🔹 If user is logged in
  if (user) {
    console.log("User is logged in, showing welcome screen:", user);
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <GlassCard className="p-8 text-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Welcome!</h2>
            <p className="text-white/70">You are logged in as {user.email}</p>
          </div>
          <GradientButton
            onClick={signOut}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Signing out..." : "Sign Out"}
          </GradientButton>
        </GlassCard>
      </div>
    );
  }

  // 🔹 Login / Signup form
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={isLogin ? "login" : "signup"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard className="p-8 w-full max-w-md mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">
                  {isLogin ? "Welcome Back" : "Create Account"}
                </h2>
                <p className="text-white/70">
                  {isLogin
                    ? "Sign in to your account"
                    : "Join our attendance system"}
                </p>
              </div>

              {!isLogin && (
                <RoleSelector
                  selectedRole={selectedRole}
                  onRoleChange={setSelectedRole}
                />
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                             text-white placeholder-white/50 focus:outline-none focus:ring-2 
                             focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  />
                  {formErrors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-1"
                    >
                      {formErrors.email}
                    </motion.p>
                  )}
                </div>

                {/* Name Field */}
                {!isLogin && (
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                               text-white placeholder-white/50 focus:outline-none focus:ring-2 
                               focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    />
                    {formErrors.name && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-400 text-sm mt-1"
                      >
                        {formErrors.name}
                      </motion.p>
                    )}
                  </div>
                )}

                {/* Student-specific fields */}
                {!isLogin && selectedRole === "student" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      {/* Roll No */}
                      <div>
                        <label className="block text-white/80 text-sm font-medium mb-2">
                          Roll Number
                        </label>
                        <input
                          type="text"
                          name="rollNo"
                          value={formData.rollNo}
                          onChange={handleChange}
                          placeholder="001"
                          className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                                   text-white placeholder-white/50 focus:outline-none focus:ring-2 
                                   focus:ring-emerald-500 focus:border-transparent transition-all duration-300"
                        />
                        {formErrors.rollNo && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-400 text-sm mt-1"
                          >
                            {formErrors.rollNo}
                          </motion.p>
                        )}
                      </div>

                      {/* Standard */}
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
                          <option value="" className="bg-gray-800">
                            Select
                          </option>
                          {standards.map((std) => (
                            <option
                              key={std}
                              value={std}
                              className="bg-gray-800"
                            >
                              {std}
                            </option>
                          ))}
                        </select>
                        {formErrors.standard && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-400 text-sm mt-1"
                          >
                            {formErrors.standard}
                          </motion.p>
                        )}
                      </div>
                    </div>

                    {/* Class */}
                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Class
                      </label>
                      <div className="flex space-x-2">
                        {classes.map((cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                className: cls,
                              }))
                            }
                            className={`flex-1 py-3 rounded-xl font-medium transition-all duration-300
                              ${
                                formData.className === cls
                                  ? "bg-emerald-500 text-white shadow-lg"
                                  : "bg-white/10 text-white/70 hover:bg-white/20"
                              }`}
                          >
                            {cls}
                          </button>
                        ))}
                      </div>
                      {formErrors.className && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-400 text-sm mt-1"
                        >
                          {formErrors.className}
                        </motion.p>
                      )}
                    </div>
                  </>
                )}

                {/* Parent-specific field */}
                {!isLogin && selectedRole === "parent" && (
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">
                      Student Roll Number
                    </label>
                    <input
                      type="text"
                      name="studentRollNo"
                      value={formData.studentRollNo}
                      onChange={handleChange}
                      placeholder="Enter student's roll number"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                               text-white placeholder-white/50 focus:outline-none focus:ring-2 
                               focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    />
                    {formErrors.studentRollNo && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-400 text-sm mt-1"
                      >
                        {formErrors.studentRollNo}
                      </motion.p>
                    )}
                  </div>
                )}

                {/* Password */}
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                             text-white placeholder-white/50 focus:outline-none focus:ring-2 
                             focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  />
                  {formErrors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-1"
                    >
                      {formErrors.password}
                    </motion.p>
                  )}
                </div>

                {/* Confirm Password */}
                {!isLogin && (
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                               text-white placeholder-white/50 focus:outline-none focus:ring-2 
                               focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    />
                    {formErrors.confirmPassword && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-400 text-sm mt-1"
                      >
                        {formErrors.confirmPassword}
                      </motion.p>
                    )}
                  </div>
                )}

                {/* Error */}
                {(submitError || error) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/20 border border-red-500/50 rounded-xl p-4"
                  >
                    <p className="text-red-400 text-sm">
                      {submitError || getErrorMessage(error)}
                    </p>
                  </motion.div>
                )}

                {/* Submit */}
                <GradientButton
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || loading}
                  variant={
                    selectedRole === "faculty"
                      ? "primary"
                      : selectedRole === "student"
                      ? "success"
                      : "primary"
                  }
                >
                  {isSubmitting || loading
                    ? isLogin
                      ? "Signing in..."
                      : "Creating account..."
                    : isLogin
                    ? "Sign In"
                    : "Create Account"}
                </GradientButton>
              </form>

              {/* Toggle */}
              <div className="mt-6 text-center">
                <p className="text-white/70">
                  {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}{" "}
                  <button
                    onClick={toggleForm}
                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-300"
                  >
                    {isLogin ? "Sign up" : "Sign in"}
                  </button>
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default AuthForm;
