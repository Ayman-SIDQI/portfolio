"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Send, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { sendEmailAction } from "@/app/actions";

export default function Contact() {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: "" });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });
    
    const formData = new FormData(e.currentTarget);
    
    startTransition(async () => {
      const result = await sendEmailAction(formData);
      if (result?.error) {
        setStatus({ type: 'error', message: result.error });
      } else if (result?.success) {
        setStatus({ type: 'success', message: result.mocked ? "Mock email sent (API key missing)." : "Email sent successfully!" });
        // Reset form
        (e.target as HTMLFormElement).reset();
      }
    });
  };

  return (
    <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 max-w-4xl mx-auto relative z-10" id="contact">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="bg-black/40 backdrop-blur-2xl p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2" />
        
        <div className="text-center mb-8 sm:mb-12">
          <Mail className="mx-auto text-white/50 mb-4 sm:mb-6 w-10 h-10 sm:w-12 sm:h-12" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 text-white uppercase tracking-widest">
            Get In Touch
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Have a project in mind? Let's build something extraordinary together.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-zinc-300 ml-1">Name</label>
              <input 
                type="text" 
                id="name"
                name="name"
                required
                disabled={isPending}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all placeholder:text-zinc-600 disabled:opacity-50"
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-zinc-300 ml-1">Email</label>
              <input 
                type="email" 
                id="email"
                name="email"
                required
                disabled={isPending}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all placeholder:text-zinc-600 disabled:opacity-50"
                placeholder="john@example.com"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="message" className="text-sm font-medium text-zinc-300 ml-1">Message</label>
            <textarea 
              id="message"
              name="message"
              required
              disabled={isPending}
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all placeholder:text-zinc-600 resize-none disabled:opacity-50"
              placeholder="Tell me about your project..."
            />
          </div>

          {status.type === 'success' && (
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400">
              <CheckCircle size={20} />
              <p>{status.message}</p>
            </div>
          )}

          {status.type === 'error' && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
              <AlertCircle size={20} />
              <p>{status.message}</p>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.1)" }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isPending}
            className="w-full bg-white text-black font-semibold rounded-xl px-6 py-4 flex items-center justify-center gap-2 transition-colors hover:bg-zinc-200 mt-8 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span>{isPending ? 'Sending...' : 'Send Message'}</span>
            {!isPending && <Send size={18} />}
          </motion.button>
        </form>
      </motion.div>
    </section>
  );
}
