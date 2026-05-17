import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import Footer from '../components/Footer';
import { useSettings } from '../context/SettingsContext';

export default function Terms() {
  const { settings } = useSettings();

  return (
    <div className="bg-slate-950 min-h-screen text-slate-50 font-sans">
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 py-4">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <ArrowLeft size={20} className="text-slate-500 hover:text-white transition-colors" />
            {settings.agency_name.split(' ')[0]} <span className="text-blue-500">{settings.agency_name.split(' ').slice(1).join(' ')}</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-20">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
            <FileText size={24} />
          </div>
          <h1 className="text-4xl font-bold text-white">Terms of Service</h1>
        </div>

        <div className="prose prose-invert max-w-none space-y-8 text-slate-400">
          <section>
            <h2 className="text-xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the services provided by {settings.agency_name}, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-4">2. Description of Service</h2>
            <p>
              {settings.agency_name} provides AI automation, CRM integration, and digital marketing services. We reserve the right to modify or discontinue any service at any time without notice.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-4">3. Payment and Subscriptions</h2>
            <p>
              All payments are processed securely. Subscriptions are billed monthly in advance. You may cancel your subscription at any time, but no refunds will be provided for partial months of service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-4">4. Intellectual Property</h2>
            <p>
              All content and materials provided as part of our services are the intellectual property of {settings.agency_name} or its licensors. You are granted a limited, non-exclusive license to use these materials for your business purposes only.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-4">5. Limitation of Liability</h2>
            <p>
              {settings.agency_name} shall not be liable for any indirect, incidental, special, or consequential damages resulting from the use or inability to use our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-4">6. Governing Law</h2>
            <p>
              These terms shall be governed by and construed in accordance with the laws of the State of Pennsylvania, without regard to its conflict of law provisions.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
