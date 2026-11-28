
import { Link } from "react-router-dom";
import {
  Keyboard,
  ArrowRight,
  Mail,
} from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#0d0d16] border-t border-white/10 text-gray-400">

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* BRAND */}

          <div>
            <Link to="/" className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white">
                <Keyboard size={23} />
              </div>

              <span className="text-2xl font-bold text-white">
                Type<span className="text-yellow-400">Master</span>
              </span>
            </Link>

            <p className="text-sm leading-7 max-w-xs">
              Improve your typing speed, accuracy and productivity
              with our interactive typing practice platform.
            </p>

            <div className="flex items-center gap-3 mt-6">

              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 rounded-lg bg-white/5 hover:bg-yellow-600 flex items-center justify-center text-white transition"
              >
                {/* <Github size={19} /> */}
              </a>

              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-lg bg-white/5 hover:bg-yellow-600 flex items-center justify-center text-white transition"
              >
                {/* <Instagram size={19} /> */}
              </a>

              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="w-10 h-10 rounded-lg bg-white/5 hover:bg-yellow-600 flex items-center justify-center text-white transition"
              >
                {/* <Twitter size={19} /> */}
              </a>

              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-10 h-10 rounded-lg bg-white/5 hover:bg-yellow-600 flex items-center justify-center text-white transition"
              >
                {/* <Youtube size={19} /> */}
              </a>

            </div>
          </div>

          {/* QUICK LINKS */}

          <div>
            <h3 className="text-white font-semibold text-lg mb-6">
              Quick Links
            </h3>

            <ul className="space-y-4 text-sm">
              <li><Link to="/" className="hover:text-yellow-400 transition">Home</Link></li>
              <li><Link to="/typing-test" className="hover:text-yellow-400 transition">Typing Test</Link></li>
              <li><Link to="/practice" className="hover:text-yellow-400 transition">Practice</Link></li>
              <li><Link to="/leaderboard" className="hover:text-yellow-400 transition">Leaderboard</Link></li>
              <li><Link to="/dashboard" className="hover:text-yellow-400 transition">Dashboard</Link></li>
            </ul>
          </div>

          {/* ACCOUNT */}

          <div>
            <h3 className="text-white font-semibold text-lg mb-6">
              My Account
            </h3>

            <ul className="space-y-4 text-sm">
              <li><Link to="/login" className="hover:text-yellow-400 transition">Login</Link></li>
              <li><Link to="/register" className="hover:text-yellow-400 transition">Create Account</Link></li>
              <li><Link to="/profile" className="hover:text-yellow-400 transition">My Profile</Link></li>
              <li><Link to="/settings" className="hover:text-yellow-400 transition">Settings</Link></li>
              <li><Link to="/forgot-password" className="hover:text-yellow-400 transition">Forgot Password</Link></li>
            </ul>
          </div>

          {/* NEWSLETTER */}

          <div>
            <h3 className="text-white font-semibold text-lg mb-6">
              Stay Updated
            </h3>

            <p className="text-sm leading-7 mb-5">
              Get typing tips, updates and productivity ideas.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("Newsletter feature will be available soon!");
              }}
              className="flex items-center bg-[#171722] border border-white/10 rounded-xl overflow-hidden"
            >
              <Mail size={18} className="ml-4 shrink-0" />

              <input
                type="email"
                required
                placeholder="Your email address"
                className="w-full min-w-0 bg-transparent outline-none px-3 py-3 text-sm text-white placeholder:text-gray-500"
              />

              <button
                type="submit"
                aria-label="Subscribe"
                className="bg-yellow-600 hover:bg-yellow-500 p-3 text-white transition"
              >
                <ArrowRight size={19} />
              </button>
            </form>

            <p className="text-xs text-gray-500 mt-3">
              No spam. Unsubscribe anytime.
            </p>
          </div>

        </div>

        {/* BOTTOM */}

        <div className="border-t border-white/10 mt-14 pt-7 flex flex-col md:flex-row items-center justify-between gap-5">

          <p className="text-sm text-center">
            © 2026 TypeMaster. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link to="/terms" className="hover:text-yellow-400 transition">
              Terms & Conditions
            </Link>

            <Link to="/privacy" className="hover:text-yellow-400 transition">
              Privacy Policy
            </Link>
          </div>

          <p className="text-sm">
            Made with <span className="text-red-400">♥</span> for typists
          </p>

        </div>

      </div>

    </footer>
  );
}

export default Footer;
