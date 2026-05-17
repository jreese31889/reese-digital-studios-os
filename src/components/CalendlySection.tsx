import { useSettings } from '../context/SettingsContext';
import { InlineWidget } from 'react-calendly';

export default function CalendlySection() {
  const { settings } = useSettings();

  return (
    <section id="schedule" className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-display">
            Schedule Your <span className="text-blue-500">Free Strategy Call</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Pick a time that works for you and let's discuss how we can automate your business growth.
          </p>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-blue-900/20">
          <InlineWidget 
            url={settings.calendly_url}
            styles={{ height: '700px' }}
            pageSettings={{
              backgroundColor: 'ffffff',
              hideEventTypeDetails: false,
              hideLandingPageDetails: false,
              primaryColor: '2563eb',
              textColor: '1e293b'
            }}
          />
        </div>
      </div>
    </section>
  );
}
