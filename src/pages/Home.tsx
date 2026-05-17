import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Problem from '../components/Problem';
import ServicesPreview from '../components/ServicesPreview';
import HowItWorks from '../components/HowItWorks';
import Pricing from '../components/Pricing';
import AboutSection from '../components/AboutSection';
import Testimonials from '../components/Testimonials';
import CalendlySection from '../components/CalendlySection';
import CTASection from '../components/CTASection';
import Footer from '../components/Footer';
import ROICalculator from '../components/ROICalculator';
import SEO from '../components/SEO';

export default function Home() {
  return (
    <div className="bg-slate-950 min-h-screen font-sans selection:bg-blue-500/30">
      <SEO />
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <ServicesPreview />
        <ROICalculator />
        <HowItWorks />
        <Pricing />
        <AboutSection />
        <Testimonials />
        <CalendlySection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
