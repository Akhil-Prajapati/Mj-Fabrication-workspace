import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Mail, X } from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { SMOOTH_SPRING, TACTILE_SPRING } from "./motion/IndustrialMotion";

const ChatWidget = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={SMOOTH_SPRING}
            className="mb-3 w-72 sm:w-80 bg-white border border-[#DDE5F0] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#1558B0] text-white flex items-center justify-between">
              <div>
                <div className="font-display font-bold text-base">
                  MJ Fabrication
                </div>
                <div className="text-xs text-[#DBEAFE]">
                  Quick help &amp; free quotes
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close contact menu"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-[#475569] leading-relaxed">
                Send a site photo, size, or drawing — we reply with a clear price within 24 hours.
              </p>

              <a
                href={COMPANY.buildWhatsAppUrl(
                  "Hello MJ Fabrication, I would like a quote for fabrication work."
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("click_whatsapp", { source: "chat_widget" })}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#15803D] hover:bg-[#116932] text-white font-semibold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>

              <a
                href={`tel:+${COMPANY.phoneRaw}`}
                onClick={() => trackEvent("click_phone", { source: "chat_widget" })}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#EAF2FD] hover:bg-[#DBEAFE] text-[#1558B0] font-semibold text-sm transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" />
                Call {COMPANY.phoneDisplay}
              </a>

              <a
                href={COMPANY.buildMailtoUrl(
                  "Quote Request - MJ Fabrication"
                )}
                onClick={() => trackEvent("click_email", { source: "chat_widget" })}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#DDE5F0] hover:bg-[#EFF6FF] hover:border-[#1558B0]/35 hover:text-[#1558B0] text-[#334155] font-medium text-xs transition-colors"
              >
                <Mail className="w-4 h-4" />
                Email {COMPANY.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.92 }}
        transition={TACTILE_SPRING}
        aria-label="Open quick contact options"
        className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-colors relative ${
          open
            ? "bg-[#0F172A] text-white"
            : "bg-[#15803D] hover:bg-[#116932] text-white"
        }`}
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        {!open && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-[#EA6A1A] border-2 border-white" />
        )}
      </motion.button>
    </div>
  );
};

export default ChatWidget;
