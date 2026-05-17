import { Star, Quote } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      name: "John Miller",
      role: "Miller Roofing & Siding",
      content: "The CRM setup and AI follow-up changed everything for us. We're responding to leads in seconds, not hours. Our booked estimates have nearly doubled.",
      rating: 5
    },
    {
      name: "Sarah Thompson",
      role: "Thompson Home Services",
      content: "I was skeptical about AI, but the chat assistant on our site is incredible. It qualifies leads and books appointments while we're out on jobs. Highly recommend.",
      rating: 5
    },
    {
      name: "Mike Rodriguez",
      role: "Rodriguez Roofing Systems",
      content: "Finally, a marketing agency that understands the roofing business. They didn't just give us a website; they gave us a growth engine. Our reviews are way up.",
      rating: 5
    }
  ];

  return (
    <section id="reviews" className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 font-display tracking-tight leading-tight">
            What Roofing Owners <br />
            <span className="text-blue-500">Value Most.</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Our work is designed to help businesses feel more organized, more modern, and more prepared to convert leads into customers.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group relative">
              <Quote className="absolute top-8 right-8 text-blue-500/20 group-hover:text-blue-500/40 transition-colors" size={48} />
              
              <div className="flex gap-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={16} className="fill-blue-500 text-blue-500" />
                ))}
              </div>

              <p className="text-slate-300 text-lg leading-relaxed mb-8 italic">
                "{testimonial.content}"
              </p>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-black text-xl">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white font-bold">{testimonial.name}</p>
                  <p className="text-slate-500 text-xs uppercase tracking-widest font-black">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
