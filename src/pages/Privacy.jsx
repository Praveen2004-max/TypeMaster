
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

function Privacy() {
  return (
    <div className="min-h-screen bg-[#09090f] text-white px-5 py-12">
      <div className="max-w-4xl mx-auto">

        <Link to="/register" className="inline-flex items-center gap-2 text-gray-400 hover:text-purple-400 mb-10">
          <ArrowLeft size={18} /> Back to Register
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="text-purple-400" size={32} />
          <h1 className="text-3xl sm:text-4xl font-bold">Privacy Policy</h1>
        </div>

        <p className="text-gray-400 mb-10">
          Last updated: November 28, 2026
        </p>

        <div className="space-y-8 text-gray-300 leading-7">

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">1. Information We Collect</h2>
            <p>
              Depending on the features you use, TypeMaster may collect
              information such as your name, email address, profile
              details, typing results, and website preferences.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">2. How We Use Information</h2>
            <p>
              Information may be used to manage accounts, display
              typing statistics, improve the user experience, and
              provide website features.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">3. Data Storage</h2>
            <p>
              This current frontend demo may store some profile and
              preference information in your browser's local storage.
              This is not secure production storage.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">4. Data Security</h2>
            <p>
              A production version should use appropriate security
              measures to protect account information. Do not use
              real passwords or sensitive personal information in
              this frontend-only demo.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">5. Third-Party Services</h2>
            <p>
              Future versions may integrate third-party services.
              Those services may have their own privacy policies
              and data practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">6. Your Choices</h2>
            <p>
              You can manage some saved preferences and profile
              information through your browser and the website's
              available settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">7. Contact</h2>
            <p>
              For privacy-related questions, contact the TypeMaster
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

export default Privacy;
