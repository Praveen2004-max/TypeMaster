
import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";

function Terms() {
  return (
    <div className="min-h-screen bg-[#09090f] text-white px-5 py-12">
      <div className="max-w-4xl mx-auto">

        <Link to="/register" className="inline-flex items-center gap-2 text-gray-400 hover:text-purple-400 mb-10">
          <ArrowLeft size={18} /> Back to Register
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <FileText className="text-purple-400" size={32} />
          <h1 className="text-3xl sm:text-4xl font-bold">Terms & Conditions</h1>
        </div>

        <p className="text-gray-400 mb-10">
          Last updated: November 28, 2026
        </p>

        <div className="space-y-8 text-gray-300 leading-7">

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">1. Introduction</h2>
            <p>
              Welcome to TypeMaster. By accessing or using our website,
              you agree to follow these Terms and Conditions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">2. Account Registration</h2>
            <p>
              You are responsible for providing accurate information
              when creating your account and keeping your login
              credentials secure.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">3. Acceptable Use</h2>
            <p>
              You agree to use TypeMaster for lawful typing practice
              and educational purposes. You must not attempt to damage,
              disrupt, or misuse the website.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">4. Typing Results</h2>
            <p>
              Typing speed, accuracy, scores, rankings, and achievements
              are provided for practice and informational purposes.
              We do not guarantee any particular typing performance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">5. Intellectual Property</h2>
            <p>
              The TypeMaster name, design, branding, and original
              website content may not be copied or redistributed
              without permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">6. Changes to Terms</h2>
            <p>
              We may update these terms when necessary. Continued use
              of the website after changes means you accept the updated
              terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">7. Contact</h2>
            <p>
              For questions about these terms, contact the TypeMaster
              website administrator.
            </p>
          </section>

        </div>

        <div className="border-t border-white/10 mt-12 pt-6 text-sm text-gray-500">
          © 2026 TypeMaster. All rights reserved.
        </div>

      </div>
    </div>
  );
}

export default Terms;
