
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Keyboard,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      server: "",
    }));

    setMessage("");
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Backend Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsLoading(true);
      setMessage("");
      setErrors({});

      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      // Clear previous token
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");

      // Remember Me functionality
      if (rememberMe) {
        localStorage.setItem("token", response.token);
      } else {
        sessionStorage.setItem("token", response.token);
      }

      // Save logged-in user information
      localStorage.setItem(
        "typemaster_current_user",
        JSON.stringify(response.user)
      );

      setMessage("Login successful!");

      // Redirect according to user role
      if (response.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      setErrors({
        server: error.message || "Login failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white flex">

      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-yellow-950 via-[#15102b] to-[#09090f] p-14 flex-col justify-between">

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

          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full text-yellow-300 text-sm mb-7">
            <CheckCircle2 size={16} />
            Improve your typing journey
          </div>

          <h1 className="text-5xl xl:text-6xl font-bold leading-tight mb-7">
            Welcome Back to Your
            <span className="block text-yellow-400">
              Typing Journey.
            </span>
          </h1>

          <p className="text-gray-400 text-lg leading-8">
            Practice smarter, track your progress, and become
            a faster and more accurate typist every day.
          </p>

          <div className="grid grid-cols-3 gap-5 mt-12">

            <div>
              <h3 className="text-3xl font-bold">100+</h3>
              <p className="text-gray-500 text-sm mt-2">Exercises</p>
            </div>

            <div>
              <h3 className="text-3xl font-bold">5+</h3>
              <p className="text-gray-500 text-sm mt-2">Practice Modes</p>
            </div>

            <div>
              <h3 className="text-3xl font-bold">24/7</h3>
              <p className="text-gray-500 text-sm mt-2">Learning</p>
            </div>

          </div>
        </div>

        <p className="relative z-10 text-gray-600 text-sm">
          © 2026 TypeMaster. All rights reserved.
        </p>
      </div>

      {/* Right Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-5 py-12 sm:px-10">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <Link
            to="/"
            className="flex lg:hidden items-center justify-center gap-3 mb-12"
          >
            <div className="w-10 h-10 rounded-xl bg-yellow-600 flex items-center justify-center">
              <Keyboard size={23} />
            </div>

            <span className="text-2xl font-bold">
              Type<span className="text-yellow-400">Master</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-9">

            <p className="text-yellow-400 text-sm font-semibold mb-3">
              WELCOME BACK
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold mb-3">
              Login to your account
            </h2>

            <p className="text-gray-400">
              Enter your details to continue learning.
            </p>

          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-4 mb-7">

            <button
              type="button"
              onClick={() =>
                setMessage("Google login is not connected yet.")
              }
              className="flex items-center justify-center gap-3 bg-[#151520] border border-white/10 hover:border-yellow-500/50 rounded-xl py-3 transition"
            >
              Google
            </button>

            <button
              type="button"
              onClick={() =>
                setMessage("GitHub login is not connected yet.")
              }
              className="flex items-center justify-center gap-3 bg-[#151520] border border-white/10 hover:border-yellow-500/50 rounded-xl py-3 transition"
            >
              GitHub
            </button>

          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-7">

            <div className="h-px flex-1 bg-white/10" />

            <span className="text-gray-500 text-sm">
              OR CONTINUE WITH EMAIL
            </span>

            <div className="h-px flex-1 bg-white/10" />

          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>

              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <div
                className={`flex items-center gap-3 bg-[#151520] border rounded-xl px-4 transition ${
                  errors.email
                    ? "border-red-500"
                    : "border-white/10 focus-within:border-yellow-500"
                }`}
              >

                <Mail size={19} className="text-gray-500" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-600"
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

              <div className="flex items-center justify-between mb-2">

                <label className="text-sm font-medium">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-yellow-400 hover:text-yellow-300 text-sm"
                >
                  Forgot Password?
                </Link>

              </div>

              <div
                className={`flex items-center gap-3 bg-[#151520] border rounded-xl px-4 transition ${
                  errors.password
                    ? "border-red-500"
                    : "border-white/10 focus-within:border-yellow-500"
                }`}
              >

                <Lock size={19} className="text-gray-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-500 hover:text-white"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

              {errors.password && (
                <p className="text-red-400 text-xs mt-2">
                  {errors.password}
                </p>
              )}

            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between gap-3">

              <label className="flex items-center gap-3 text-sm text-gray-400 cursor-pointer">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-yellow-600"
                />

                Remember me

              </label>

              <span className="text-xs text-gray-500">
                Secure Login
              </span>

            </div>

            {/* Server Error */}
            {errors.server && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl">
                {errors.server}
              </div>
            )}

            {/* Success Message */}
            {message && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-sm p-4 rounded-xl">
                {message}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-xl font-semibold transition"
            >
              {isLoading ? "Logging in..." : "Login to Account"}

              {!isLoading && <ArrowRight size={18} />}
            </button>

          </form>

          {/* Register Link */}
          <p className="text-center text-gray-400 text-sm mt-8">
            Don't have an account?{" "}

            <Link
              to="/register"
              className="text-yellow-400 hover:text-yellow-300 font-semibold"
            >
              Create Account
            </Link>
          </p>

          {/* Back Home */}
          <div className="text-center mt-8">

            <Link
              to="/"
              className="text-gray-500 hover:text-yellow-400 text-sm transition"
            >
              ← Back to Home
            </Link>

          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;
