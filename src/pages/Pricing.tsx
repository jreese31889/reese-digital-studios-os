import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Pricing from '../components/Pricing';
import FAQ from '../components/FAQ';
import CTASection from '../components/CTASection';
import SEO from '../components/SEO';

export default function PricingPage() {
  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title="Pricing | Roofing Growth Systems | Reese Digital Studios" />
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6">
              Our Plans
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 font-display tracking-tight">
              Choose Your Roofing <br />
              <span className="text-blue-500">Growth System.</span>
            </h1>
            <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed">
              Simple, structured pricing for roofing companies. No hidden fees, just growth.
            </p>
          </div>

          <Pricing />
          
          <div className="mt-32">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-white mb-6 font-display tracking-tight">Frequently Asked Questions</h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">Everything you need to know about our roofing growth systems.</p>
            </div>
            <FAQ />
          </div>
        </div>
      </main>

      <CTASection />
      <Footer />
    </div>
  );
}
