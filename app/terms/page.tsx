import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-seva-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-seva-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
            <p className="text-gray-500">Last updated: April 2026</p>
          </div>
        </div>

        <div className="prose prose-blue max-w-none text-gray-600 space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing and using NeedBridge, you accept and agree to be bound by the terms and provision of this agreement. 
              In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Description of Service</h2>
            <p>
              NeedBridge provides an AI-powered platform for NGO management, volunteer coordination, and real-time mapping of community needs. 
              We are an intermediary connecting willing volunteers and NGOs with communities in need.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. User Conduct</h2>
            <p>
              Users agree to use the platform only for lawful purposes. You agree not to take any action that might compromise the security of the site, render the site inaccessible to others or otherwise cause damage to the site or its content.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Privacy Policy</h2>
            <p>
              Your privacy is very important to us. We designed our Data Policy to make important disclosures about how you can use NeedBridge to share with others and how we collect and can use your content and information. Please read our <Link href="/privacy" className="text-seva-primary hover:underline">Privacy Policy</Link>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Disclaimer of Warranties</h2>
            <p>
              Your use of the service is at your sole risk. The service is provided on an "as is" and "as available" basis. 
              NeedBridge expressly disclaims all warranties of any kind.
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

