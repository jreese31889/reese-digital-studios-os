import { motion } from 'motion/react';
import { CheckCircle2, Star, Quote } from 'lucide-react';

export default function SocialProof() {
  const testimonials = [
    {
      name: "Sarah Jenkins",
      role: "Owner, Jenkins Roofing",
      text: "We were losing leads every day because we couldn't answer the phone fast enough. Reese Digital set up an AI chat that books appointments for us. It's paid for itself 10x over.",
      rating: 5,
      location: "York, PA"
    },
    {
      name: "Mike Thompson",
      role: "Thompson HVAC Services",
      text: "The website they built is beautiful, but the automation is the real game changer. I wake up to new booked jobs on my calendar without lifting a finger.",
      rating: 5,
      location: "Harrisburg, PA"
    },
    {
      name: "David Miller",
      role: "Miller Plumbing & Heating",
      text: "Professional, responsive, and they actually care about my business growth. The best investment I've made this year.",
      rating: 5,
      location: "Lancaster, PA"
    }
  ];

  return (
    <section className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <span className="text-blue-500 font-semibold tracking-wider uppercase text-sm mb-4 block">
            Trusted by Local Businesses
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-display">
            Real Results. <span className="text-blue-500">Real Growth.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-8 hover:border-blue-500/30 transition-colors relative group"
            >
              <Quote className="absolute top-6 right-6 text-slate-800 group-hover:text-blue-500/20 transition-colors" size={48} />
              
              <div className="flex items-center gap-1 mb-6 text-yellow-500">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={16} fill="currentColor" />
                ))}
              </div>
              
              <p className="text-slate-300 leading-relaxed mb-8 relative z-10">
                "{testimonial.text}"
              </p>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xl font-bold text-blue-500">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-white">{testimonial.name}</div>
                  <div className="text-xs text-slate-500">{testimonial.role}</div>
                  <div className="text-xs text-blue-400 mt-1 flex items-center gap-1">
                    <CheckCircle2 size={10} /> {testimonial.location}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
