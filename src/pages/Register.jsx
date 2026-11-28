
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Keyboard,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Send,
} from "lucide-react";

import { apiRequest } from "../services/api";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      server: "",
    }));

    setMessage("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Name must contain at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!agreeTerms) {
      newErrors.terms = "Please accept the terms and conditions";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsLoading(true);
      setMessage("");
      setErrors({});

      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      setRegistrationComplete(true);

      setMessage(
        response.message ||
          "Account created! Please check your email to verify your account."
      );

      setFormData({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      setAgreeTerms(false);
    } catch (error) {
      setErrors({
        server: error.message || "Registration failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14 relative overflow-hidden bg-gradient-to-br from-yellow-950 via-[#17102e] to-[#09090f]">
        <div className="absolute w-96 h-96 bg-yellow-600/20 blur-[120px] rounded-full -top-20 -left-20" />
        <div className="absolute w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full bottom-0 right-0" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-yellow-600 flex items-center justify-center">
            <Keyboard size={25} />
          </div>

          <span className="text-2xl font-bold">
            Type<span className="text-yellow-400">Master</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <h1 className="text-5xl xl:text-6xl font-bold leading-tight mb-7">
            Start Your
            <span className="block text-yellow-400">
              Typing Journey.
            </span>
          </h1>

          <p className="text-gray-400 text-lg leading-8">
            Create your free account and start improving your typing
            speed, accuracy, and productivity.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Track your typing progress",
              "Practice with different difficulty levels",
              "Compete on the global leaderboard",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-gray-300">
                <CheckCircle2 className="text-green-400" size={20} />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-gray-600 text-sm">
          © 2026 TypeMaster. All rights reserved.
        </p>
      </div>

      {/* Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="flex lg:hidden items-center justify-center gap-3 mb-10"
          >
            <div className="w-10 h-10 rounded-xl bg-yellow-600 flex items-center justify-center">
              <Keyboard size={23} />
            </div>

            <span className="text-2xl font-bold">
              Type<span className="text-yellow-400">Master</span>
            </span>
          </Link>

          {registrationComplete ? (
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mb-7">
                <Send size={36} className="text-yellow-400" />
              </div>

              <p className="text-yellow-400 text-sm font-semibold mb-3">
                VERIFY YOUR EMAIL
              </p>

              <h2 className="text-3xl font-bold mb-4">
                Check your inbox!
              </h2>

              <p className="text-gray-400 leading-7 mb-6">
                Your TypeMaster account has been created. We have requested
                an email verification link. Please open your Gmail and
                verify your email address before logging in.
              </p>

              <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 p-4 rounded-xl text-sm mb-7">
                {message}
              </div>

              <p className="text-gray-400 text-sm mb-6">
                Don't forget to check your Spam folder.
              </p>

              <Link
                to="/login"
                className="w-full flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 py-4 rounded-xl font-semibold transition"
              >
                Go to Login
                <ArrowRight size={18} />
              </Link>

              <button
                type="button"
                onClick={() => setRegistrationComplete(false)}
                className="text-gray-500 hover:text-yellow-400 text-sm mt-6"
              >
                Register another account
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <p className="text-yellow-400 text-sm font-semibold mb-3">
                  GET STARTED
                </p>

                <h2 className="text-3xl sm:text-4xl font-bold mb-3">
                  Create your account
                </h2>

                <p className="text-gray-400">
                  Join TypeMaster and improve your typing skills.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name
                  </label>

                  <div className="flex items-center gap-3 bg-[#151520] border border-white/10 focus-within:border-yellow-500 rounded-xl px-4">
                    <User size={19} className="text-gray-500" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className="w-full bg-transparent py-4 outline-none"
                    />
                  </div>

                  {errors.fullName && (
                    <p className="text-red-400 text-xs mt-2">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>

                  <div className="flex items-center gap-3 bg-[#151520] border border-white/10 focus-within:border-yellow-500 rounded-xl px-4">
                    <Mail size={19} className="text-gray-500" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full bg-transparent py-4 outline-none"
                    />
                  </div>

                  {errors.email && (
                    <p className="text-red-400 text-xs mt-2">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Password
                  </label>

                  <div className="flex items-center gap-3 bg-[#151520] border border-white/10 focus-within:border-yellow-500 rounded-xl px-4">
                    <Lock size={19} className="text-gray-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      className="w-full bg-transparent py-4 outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="text-gray-500 hover:text-white"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="text-red-400 text-xs mt-2">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Confirm Password
                  </label>

                  <div className="flex items-center gap-3 bg-[#151520] border border-white/10 focus-within:border-yellow-500 rounded-xl px-4">
                    <Lock size={19} className="text-gray-500" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      className="w-full bg-transparent py-4 outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="text-gray-500 hover:text-white"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {errors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-2">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Terms */}
                <div>
                  <label className="flex items-start gap-3 text-sm text-gray-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="w-4 h-4 mt-1 accent-yellow-600"
                    />

                    <span>
                      I agree to the{" "}
                      <Link to="/terms" className="text-yellow-400">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" className="text-yellow-400">
                        Privacy Policy
                      </Link>.
                    </span>
                  </label>

                  {errors.terms && (
                    <p className="text-red-400 text-xs mt-2">
                      {errors.terms}
                    </p>
                  )}
                </div>

                {/* Server Error */}
                {errors.server && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
                    {errors.server}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-xl font-semibold transition"
                >
                  {isLoading ? "Creating Account..." : "Create Account"}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>

              <p className="text-center text-gray-400 text-sm mt-8">
                Already have an account?{" "}
                <Link to="/login" className="text-yellow-400 font-semibold">
                  Login
                </Link>
              </p>

              <div className="text-center mt-7">
                <Link
                  to="/"
                  className="text-gray-500 hover:text-yellow-400 text-sm"
                >
                  ← Back to Home
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Register;
