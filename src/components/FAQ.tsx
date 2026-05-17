import { Plus, Minus } from 'lucide-react';
import { useState } from 'react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "How do payments work?",
      answer: "All setup fees are paid upfront before work begins. Clients can pay in full or use Afterpay if eligible. Monthly service begins after launch."
    },
    {
      question: "When does monthly billing start?",
      answer: "Monthly billing starts after your roofing growth system is launched."
    },
    {
      question: "Do you offer split payments directly?",
      answer: "No. Setup fees are paid upfront, but eligible clients may use Afterpay for flexible payment options."
    },
    {
      question: "How long does it take to get my roofing growth system up and running?",
      answer: "Most systems are built and launched within 2-4 weeks. This includes your new website, CRM setup, and initial follow-up automation."
    },
    {
      question: "Do I need to have a website already?",
      answer: "No. Whether you have an old website that needs a complete rebuild or no website at all, we'll build a high-converting system from scratch."
    },
    {
      question: "Is this just for roofing companies?",
      answer: "Yes. We focus exclusively on roofing companies. This allows us to build systems that are specifically designed for the roofing sales cycle and homeowner behavior."
    }
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {faqs.map((faq, index) => (
        <div 
          key={index} 
          className={`rounded-3xl border transition-all duration-300 overflow-hidden ${
            openIndex === index 
              ? 'bg-white/10 border-blue-500/30' 
              : 'bg-white/5 border-white/10 hover:border-white/20'
          }`}
        >
          <button 
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="w-full px-8 py-6 flex items-center justify-between text-left group"
          >
            <span className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{faq.question}</span>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
              openIndex === index ? 'bg-blue-600 text-white rotate-180' : 'bg-white/10 text-slate-400'
            }`}>
              {openIndex === index ? <Minus size={18} /> : <Plus size={18} />}
            </div>
          </button>
          
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
            openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}>
            <div className="px-8 pb-8 text-slate-400 leading-relaxed">
              {faq.answer}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
