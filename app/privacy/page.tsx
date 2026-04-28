import { LockKeyhole } from "lucide-react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-seva-purple/10 flex items-center justify-center">
            <LockKeyhole className="w-6 h-6 text-seva-purple" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
            <p className="text-gray-500">Last updated: April 2026</p>
          </div>
        </div>

        <div className="prose prose-blue max-w-none text-gray-600 space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Information We Collect</h2>
            <p>
              We collect information to provide better services to all our users. This includes basic information like your name, email address, and profile picture when you sign up using Google or Email. We also collect the geolocation data you submit in survey reports.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. How We Use Information</h2>
            <p>
              We use the information we collect to provide, maintain, protect, and improve our services, to develop new ones, and to protect NeedBridge and our users. We also use this information to offer you tailored content – like giving you more relevant search results for nearby volunteers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Information We Share</h2>
            <p>
              We do not share personal information with companies, organizations, and individuals outside of NeedBridge unless one of the following circumstances applies:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>With your consent</li>
              <li>For legal reasons</li>
              <li>With trusted NGOs (only your basic profile info to facilitate volunteering)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Information Security</h2>
            <p>
              We work hard to protect NeedBridge and our users from unauthorized access to or unauthorized alteration, disclosure, or destruction of information we hold. We encrypt many of our services using SSL and use Firebase's secure database infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Retention</h2>
            <p>
              We retain your personal data only for as long as necessary to fulfill the purposes we collected it for, including for the purposes of satisfying any legal, accounting, or reporting requirements.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t text-center">
          <Link href="/" className="text-seva-primary font-medium hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

