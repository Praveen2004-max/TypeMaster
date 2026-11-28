
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  LockKeyhole,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

import { apiRequest } from "../services/api";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest(
        `/auth/reset-password/${encodeURIComponent(token)}`,
        {
          method: "POST",
          body: JSON.stringify({
            password,
            confirmPassword,
          }),
        }
      );

      setMessage(
        data.message || "Password reset successful."
      );

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1800);

    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-6xl grid lg:grid-cols-2 bg-[#11111b] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">

        {/* LEFT SECTION */}

        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#17132d] via-[#17152e] to-[#0d0d18] relative overflow-hidden">

          <div className="absolute w-80 h-80 bg-purple-600/20 blur-[100px] rounded-full -top-20 -left-20" />

          <div className="absolute w-80 h-80 bg-blue-600/20 blur-[100px] rounded-full bottom-0 right-0" />

          <div className="relative z-10">

            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <LockKeyhole size={23} />
              </div>

              <span className="text-2xl font-bold">
                Type<span className="text-purple-400">Master</span>
              </span>
            </Link>

            <div className="mt-28">

              <div className="w-16 h-16 rounded-2xl bg-purple-500/15 border border-purple-400/20 flex items-center justify-center mb-7">
                <ShieldCheck size={34} className="text-purple-400" />
              </div>

              <h1 className="text-4xl font-bold leading-tight">
                Secure your account,
                <br />
                <span className="text-purple-400">
                  start fresh.
                </span>
              </h1>

              <p className="text-gray-400 mt-6 max-w-md leading-7">
                Create a strong new password and continue improving
                your typing speed with TypeMaster.
              </p>

            </div>
          </div>

          <div className="relative z-10 text-sm text-gray-500">
            © 2026 TypeMaster. All rights reserved.
          </div>

        </div>

        {/* RIGHT SECTION */}

        <div className="p-7 sm:p-12 lg:p-16 flex flex-col justify-center">

          {/* MOBILE LOGO */}

          <Link to="/" className="flex items-center gap-3 mb-12 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <LockKeyhole size={21} />
            </div>

            <span className="text-xl font-bold">
              Type<span className="text-purple-400">Master</span>
            </span>
          </Link>

          <Link
            to="/login"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition w-fit mb-10"
          >
            <ArrowLeft size={18} />
            Back to Login
          </Link>

          <div className="max-w-md w-full mx-auto">

            <div className="w-16 h-16 rounded-2xl bg-purple-500/15 border border-purple-400/20 flex items-center justify-center mb-7">
              <ShieldCheck size={30} className="text-purple-400" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold">
              Create New Password
            </h2>

            <p className="text-gray-400 mt-4 leading-7">
              Enter your new password below. Make sure it is strong
              and different from your previous password.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-6">

              {/* NEW PASSWORD */}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={72}
                    className="w-full bg-[#09090f] border border-white/10 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition placeholder:text-gray-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  Minimum 8 characters.
                </p>
              </div>

              {/* CONFIRM PASSWORD */}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={72}
                    className="w-full bg-[#09090f] border border-white/10 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition placeholder:text-gray-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* ERROR */}

              {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <p className="text-sm text-red-400">
                    {error}
                  </p>
                </div>
              )}

              {/* SUCCESS */}

              {message && (
                <div className="flex gap-3 items-start p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                  <CheckCircle2
                    size={21}
                    className="text-green-400 shrink-0"
                  />

                  <p className="text-sm text-green-300 leading-6">
                    {message}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !token}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 font-semibold transition shadow-lg shadow-purple-900/20 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Updating Password..." : "Update Password"}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            <div className="mt-9 text-center text-gray-400 text-sm">
              Remember your password?{" "}
              <Link
                to="/login"
                className="text-purple-400 hover:text-purple-300 font-semibold"
              >
                Sign In
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
