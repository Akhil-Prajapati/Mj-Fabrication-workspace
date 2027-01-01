import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { enquiriesApi } from "@/api/phpClient";
import { MessageCircle, Mail, Send } from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { QUOTE_FORM_ID } from "@/lib/scrollToQuoteForm";
import ThankYouCelebrationModal from "@/components/contact/ThankYouCelebrationModal";
import { PhoneInput } from "@/components/admin/PhoneInput";
import {
  sanitizeEmailInput,
  validateEmail,
  validatePhone,
} from "@/lib/contactValidation";
import {
  MagneticButton,
  TACTILE_SPRING,
} from "@/components/motion/IndustrialMotion";

const CAD_FORMATS = ["STEP / STP", "DWG", "DXF", "PDF", "Photos / Sketches", "No drawings yet"] as const;

const ContactForm = () => {
  const [searchParams] = useSearchParams();
  const [unitSystem, setUnitSystem] = useState<"imperial" | "metric">("imperial");
  const [cadFormats, setCadFormats] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    projectType: "",
    customProjectType: "",
    description: "",
    budgetRange: "",
    contactMethod: "whatsapp",
  });
  const [showCustomProjectType, setShowCustomProjectType] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [thankYouState, setThankYouState] = useState<{
    open: boolean;
    referenceId?: string;
    preferredMethod?: string;
    whatsappUrl?: string;
  }>({ open: false });
  const lastAppliedScopeRef = useRef<string | null>(null);
  const campaignParam = searchParams.get("campaign") || "";
  const offerParam = searchParams.get("offer") || "";
  const isNewYearCampaign =
    campaignParam === "new-year-2027" || campaignParam === "year-end-2026";

  useEffect(() => {
    const unitParam = searchParams.get("unit");
    if (unitParam === "imperial" || unitParam === "metric") {
      setUnitSystem(unitParam);
    }

    const regionParam = searchParams.get("region");
    const scope = searchParams.get("scope");
    const key = `${scope || ""}|${regionParam || ""}`;
    if ((!scope && !regionParam) || key === lastAppliedScopeRef.current) return;
    lastAppliedScopeRef.current = key;

    const lower = (scope || "").toLowerCase();
    let mappedType = "";
    if (lower.includes("petrol") || lower.includes("parking") || lower.includes("gazebo") || lower.includes("canop")) {
      mappedType = "petrol-parking-gazebo";
    } else if (lower.includes("amc") || lower.includes("gmc") || lower.includes("school") || lower.includes("civic")) {
      mappedType = "amc-gmc-school";
    } else if (lower.includes("shed") || lower.includes("shade")) {
      mappedType = "sheds-shades";
    } else if (lower.includes("door") || lower.includes("grill") || lower.includes("window") || lower.includes("gate")) {
      mappedType = "doors-windows-grills";
    } else if (lower.includes("railing") || lower.includes("stair")) {
      mappedType = "railings-staircases";
    } else if (lower.includes("rack") || lower.includes("storage")) {
      mappedType = "industrial-racks";
    } else if (lower.includes("steel supply") || lower.includes("sourcing")) {
      mappedType = "raw-material-supply";
    } else if (lower.includes("custom")) {
      mappedType = "custom-manufacturing";
    }

    const regionLabel =
      regionParam === "houston"
        ? "Houston, Texas"
        : regionParam === "dfw"
        ? "Dallas–Fort Worth, Texas"
        : "";

    setFormData((prev) => ({
      ...prev,
      projectType: mappedType || prev.projectType,
      description: regionLabel
        ? `Project location: ${regionLabel}\n${scope ? `Work needed: ${scope}\n` : ""}Approximate dimensions / quantities: `
        : `Work needed: ${scope}\n\nApproximate size / location: `,
    }));
  }, [searchParams]);

  const toggleCadFormat = (fmt: string) => {
    setCadFormats((prev) =>
      prev.includes(fmt) ? prev.filter((item) => item !== fmt) : [...prev, fmt]
    );
  };

  const buildEnrichedDescription = () => {
    const unitLabel = unitSystem === "imperial" ? "Imperial (in / ft)" : "Metric (mm / m)";
    const cadLabel = cadFormats.length > 0 ? cadFormats.join(", ") : "";
    const metaLines = [
      isNewYearCampaign
        ? `Campaign: New Year 2027 Offer${offerParam ? ` (${offerParam})` : ""}`
        : "",
      `Units: ${unitLabel}`,
      cadLabel ? `Drawing / CAD format(s): ${cadLabel}` : "",
    ].filter(Boolean);
    return `${formData.description.trim() || "Please share approximate rate"}\n\n[${metaLines.join(" | ")}]`;
  };

  const getProjectLabel = () => {
    if (formData.projectType === "custom" && formData.customProjectType) {
      return formData.customProjectType;
    }
    const map: Record<string, string> = {
      "sheds-shades": "Industrial / Govt Shed",
      "petrol-parking-gazebo": "Petrol Pump, Parking Shade or Farmhouse Gazebo",
      "amc-gmc-school": "AMC, GMC Civic or School Campus Work",
      "doors-windows-grills": "Doors, Windows, Safety Grills or Gate",
      "railings-staircases": "Railings or Steel Staircase",
      "industrial-racks": "Warehouse / Industrial Storage Racks",
      "custom-manufacturing": "Custom Welded Frames / Local Partner Work",
      "raw-material-supply": "Local Steel Sourcing & Cut-to-Size",
    };
    return map[formData.projectType] || formData.projectType || "Fabrication Quote";
  };

  const submitToBackend = async (
    showToastOnError = true
  ): Promise<{ ok: boolean; id?: number }> => {
    try {
      const result = await enquiriesApi.submit({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        project_type:
          formData.projectType === "custom"
            ? formData.customProjectType.trim()
            : formData.projectType,
        description: buildEnrichedDescription(),
        budget_range: formData.budgetRange,
      });
      const savedId = result?.id;
      trackEvent("form_submit_inquiry", {
        project_type: formData.projectType || "unspecified",
        contact_method: formData.contactMethod,
        budget_range: formData.budgetRange || "unspecified",
        backend_saved: Boolean(savedId),
      });
      return { ok: true, id: savedId };
    } catch {
      if (showToastOnError) {
        toast({
          title: "Online Save Unavailable",
          description: "Please tap Send on WhatsApp or call +91 97129 29748 directly.",
          variant: "destructive",
        });
      }
      return { ok: false };
    }
  };

  const handleWhatsApp = (skipBackend = false) => {
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast({
        title: "Name & Phone Needed",
        description: "Please enter your name and phone number first.",
        variant: "destructive",
      });
      return;
    }
    const message =
      `*Quote Request - MJ Fabrication*\n\n` +
      `• *Name:* ${formData.name}\n` +
      `• *Phone:* ${formData.phone}\n` +
      `• *Email:* ${formData.email || "Not given"}\n` +
      `• *Work Type:* ${getProjectLabel()}\n` +
      `• *Details:* ${buildEnrichedDescription()}\n` +
      `• *Budget:* ${formData.budgetRange || "To discuss"}`;
    trackEvent("click_whatsapp", {
      source: "contact_form",
      campaign: isNewYearCampaign ? "new-year-2027" : undefined,
    });
    window.open(COMPANY.buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    if (!skipBackend) submitToBackend(false);
  };

  const handleEmail = (skipBackend = false) => {
    if (!formData.name.trim()) {
      toast({
        title: "Name Needed",
        description: "Please enter your name to draft the email.",
        variant: "destructive",
      });
      return;
    }
    const body =
      `Hello MJ Fabrication,\n\n` +
      `I would like a quote for:\n` +
      `• Name: ${formData.name}\n` +
      `• Phone: ${formData.phone || "N/A"}\n` +
      `• Email: ${formData.email || "N/A"}\n` +
      `• Work Type: ${getProjectLabel()}\n` +
      `• Details:\n${buildEnrichedDescription()}\n\n` +
      `Thank you,\n${formData.name}`;
    trackEvent("click_email", {
      source: "contact_form",
      campaign: isNewYearCampaign ? "new-year-2027" : undefined,
    });
    const mailtoHref = COMPANY.buildMailtoUrl(`Quote Request: ${getProjectLabel()}`, body);
    // Defer mailto navigation briefly so beacon hit flushes cleanly in all browsers
    window.setTimeout(() => {
      window.location.href = mailtoHref;
    }, 60);
    if (!skipBackend) submitToBackend(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.email.trim() ||
      !formData.projectType.trim() ||
      !formData.description.trim() ||
      (formData.projectType === "custom" && !formData.customProjectType.trim())
    ) {
      toast({
        title: "Please Fill Required Fields",
        description: "Complete all marked (*) fields before sending.",
        variant: "destructive",
      });
      return;
    }

    const phoneErr = validatePhone(formData.phone, true);
    if (phoneErr) {
      toast({
        title: "Invalid Phone Number",
        description: phoneErr,
        variant: "destructive",
      });
      return;
    }
    const emailErr = validateEmail(formData.email, true);
    if (emailErr) {
      toast({
        title: "Invalid Email Address",
        description: emailErr,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const methodLabel =
        formData.contactMethod === "phone"
          ? "Phone Call"
          : formData.contactMethod === "email"
          ? "Email"
          : "WhatsApp";
      const summaryMessage =
        `*Quote Request - MJ Fabrication*\n\n` +
        `• *Name:* ${formData.name}\n` +
        `• *Phone:* ${formData.phone}\n` +
        `• *Email:* ${formData.email || "Not given"}\n` +
        `• *Work Type:* ${getProjectLabel()}\n` +
        `• *Details:* ${buildEnrichedDescription()}\n` +
        `• *Budget:* ${formData.budgetRange || "To discuss"}`;

      const res = await submitToBackend(true);
      if (!res.ok) {
        // Keep the user's entered details intact if online save failed
        return;
      }

      const refId = res.id ? `MJF-${res.id}` : undefined;
      const waWithRef = refId
        ? `${summaryMessage}\n• *Ref:* ${refId}`
        : summaryMessage;

      setThankYouState({
        open: true,
        referenceId: refId,
        preferredMethod: methodLabel,
        whatsappUrl: COMPANY.buildWhatsAppUrl(waWithRef),
      });

      setCadFormats([]);
      setShowCustomProjectType(false);
      setFormData({
        name: "",
        phone: "",
        email: "",
        projectType: "",
        customProjectType: "",
        description: "",
        budgetRange: "",
        contactMethod: "whatsapp",
      });
    } catch {
      toast({
        title: "Could Not Send Online",
        description: "Please tap WhatsApp or call us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const update = (field: string, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "projectType") {
        next.customProjectType = "";
        setShowCustomProjectType(value === "custom");
      }
      return next;
    });
  };

  return (
    <div
      id={QUOTE_FORM_ID}
      className="scroll-mt-32 bg-white border border-[#DDE5F0] rounded-3xl overflow-hidden shadow-sm"
    >
      <div className="bg-[#1558B0] text-white p-7 sm:p-9">
        {isNewYearCampaign && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F59E0B]/20 border border-[#FBBF24]/50 text-[#FEF3C7] text-[11px] font-bold uppercase tracking-wider mb-3">
            <span>New Year 2027 Offer Applied</span>
            {offerParam ? <span>· {offerParam}</span> : null}
          </div>
        )}
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
          Request a Free Quote
        </h2>
        <p className="text-sm text-[#DBEAFE] mt-2 leading-relaxed">
          Tell us what you want built and we’ll reply within 24 hours with a fair estimate.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-7 sm:p-9 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm font-semibold text-[#0F172A]">
              Your Name *
            </Label>
            <Input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Rajesh Patel"
              className="rounded-xl h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-sm font-semibold text-[#0F172A]">
              Phone / WhatsApp *
            </Label>
            <PhoneInput
              id="phone"
              required
              value={formData.phone}
              onChange={(val) => update("phone", val)}
              placeholder="10-digit mobile"
              inputClassName="h-11 rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm font-semibold text-[#0F172A]">
            Email Address *
          </Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={(e) => update("email", sanitizeEmailInput(e.target.value))}
            placeholder="you@email.com"
            className={`rounded-xl h-11 ${
              formData.email && validateEmail(formData.email, false)
                ? "border-[#DC2626] focus-visible:ring-[#DC2626]/20"
                : ""
            }`}
          />
          {formData.email && validateEmail(formData.email, false) && (
            <p className="text-[11px] text-[#DC2626]">
              {validateEmail(formData.email, false)}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="projectType" className="text-sm font-semibold text-[#0F172A]">
            What Work Do You Need? *
          </Label>
          <Select
            value={formData.projectType}
            onValueChange={(v) => update("projectType", v)}
          >
            <SelectTrigger id="projectType" aria-required="true" className="rounded-xl h-11">
              <SelectValue placeholder="Choose work type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sheds-shades">
                Industrial / Government Shed
              </SelectItem>
              <SelectItem value="petrol-parking-gazebo">
                Petrol Pump, Parking Shade or Farmhouse Gazebo
              </SelectItem>
              <SelectItem value="amc-gmc-school">
                AMC, GMC Civic or School Campus Work
              </SelectItem>
              <SelectItem value="doors-windows-grills">
                Doors, Windows, Safety Grills or Main Gate
              </SelectItem>
              <SelectItem value="railings-staircases">
                Balcony / Safety Railings or Staircase
              </SelectItem>
              <SelectItem value="industrial-racks">
                Warehouse / Industrial Storage Racks
              </SelectItem>
              <SelectItem value="custom-manufacturing">
                Custom Welded Work / Partner CNC Support
              </SelectItem>
              <SelectItem value="raw-material-supply">
                Local Steel Sourcing &amp; Cut-to-Size
              </SelectItem>
              <SelectItem value="custom">Other Fabrication Work</SelectItem>
            </SelectContent>
          </Select>

          {showCustomProjectType && (
            <div className="space-y-1.5 mt-2.5">
              <Label htmlFor="customProjectType" className="text-xs font-semibold text-[#0F172A]">
                Describe Custom Work *
              </Label>
              <Input
                id="customProjectType"
                type="text"
                required
                value={formData.customProjectType}
                onChange={(e) => update("customProjectType", e.target.value)}
                placeholder="Briefly describe your work"
                className="rounded-xl h-11"
              />
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl bg-[#F8FAFC] border border-[#DDE5F0] p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Measurement Units
            </span>
            <div className="inline-flex rounded-full bg-white border border-[#DDE5F0] p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setUnitSystem("imperial")}
                aria-pressed={unitSystem === "imperial"}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  unitSystem === "imperial"
                    ? "bg-[#1558B0] text-white shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Imperial (in / ft)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem("metric")}
                aria-pressed={unitSystem === "metric"}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  unitSystem === "metric"
                    ? "bg-[#1558B0] text-white shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Metric (mm / m)
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569] block">
              Drawing / CAD Format Available (Optional)
            </span>
            <div className="flex flex-wrap gap-2">
              {CAD_FORMATS.map((fmt) => {
                const active = cadFormats.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleCadFormat(fmt)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-[#EAF2FD] border-[#1558B0] text-[#1558B0]"
                        : "bg-white border-[#DDE5F0] text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]"
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description" className="text-sm font-semibold text-[#0F172A]">
            Site Details / Approximate Size ({unitSystem === "imperial" ? "in / ft" : "mm / m"}) *
          </Label>
          <Textarea
            id="description"
            required
            value={formData.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder={
              unitSystem === "imperial"
                ? "Example: 40x60 ft warehouse framing for Houston, TX, or custom welded brackets (dimensions in inches/feet)."
                : "Example: 12x18 m industrial shed in Ahmedabad, or bolted racks (dimensions in mm/m)."
            }
            className="min-h-[120px] rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Label htmlFor="budgetRange" className="text-sm font-semibold text-[#0F172A]">
              Approximate Budget (Optional)
            </Label>
            <Select
              value={formData.budgetRange}
              onValueChange={(v) => update("budgetRange", v)}
            >
              <SelectTrigger id="budgetRange" className="rounded-xl h-11">
                <SelectValue placeholder="Choose budget" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="under-1l">Under ₹1,00,000</SelectItem>
                <SelectItem value="1l-5l">₹1,00,000 – ₹5,00,000</SelectItem>
                <SelectItem value="5l-15l">₹5,00,000 – ₹15,00,000</SelectItem>
                <SelectItem value="15l-50l">₹15,00,000 – ₹50,00,000</SelectItem>
                <SelectItem value="above-50l">Above ₹50,00,000</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contactMethod" className="text-sm font-semibold text-[#0F172A]">
              Best Way to Reply
            </Label>
            <Select
              value={formData.contactMethod}
              onValueChange={(v) => update("contactMethod", v)}
            >
              <SelectTrigger id="contactMethod" className="rounded-xl h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="phone">Phone Call</SelectItem>
                <SelectItem value="email">Email</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EDF2F7] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <MagneticButton className="w-full">
              <button
                type="button"
                onClick={() => handleWhatsApp(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Send on WhatsApp
              </button>
            </MagneticButton>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={TACTILE_SPRING}
              onClick={() => handleEmail(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm shadow-sm transition-colors"
            >
              <Mail className="w-4 h-4" />
              Send by Email
            </motion.button>
          </div>

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.97 }}
            transition={TACTILE_SPRING}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full border border-[#CBD5E1] hover:bg-[#F4F7FC] text-[#334155] font-semibold text-sm transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? "Sending..." : "Save Inquiry Online"}
          </motion.button>
        </div>
      </form>

      <ThankYouCelebrationModal
        open={thankYouState.open}
        onClose={() => setThankYouState((prev) => ({ ...prev, open: false }))}
        referenceId={thankYouState.referenceId}
        preferredMethod={thankYouState.preferredMethod}
        whatsappUrl={thankYouState.whatsappUrl}
      />
    </div>
  );
};

export default ContactForm;
