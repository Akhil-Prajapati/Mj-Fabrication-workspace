import { COMPANY } from "@/data/companyData";

interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContext {
  registerTool: (tool: WebMcpTool) => void | Promise<void>;
}

declare global {
  interface Navigator {
    modelContext?: ModelContext;
  }
}

let registered = false;

/**
 * Registers public, read-only business discovery and quote-link tools for
 * in-browser AI agents supporting the WebMCP navigator.modelContext API.
 */
export function registerWebMcpTools(): void {
  if (registered || typeof window === "undefined") return;
  const ctx = navigator.modelContext;
  if (!ctx || typeof ctx.registerTool !== "function") return;
  registered = true;

  const tools: WebMcpTool[] = [
    {
      name: "list_fabrication_services",
      description:
        "Returns MJ Fabrication's verified steel fabrication services and Gujarat service coverage.",
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: () => ({
        business: COMPANY.name,
        established: COMPANY.established,
        location: COMPANY.address.full,
        services: [
          "Petrol pump canopy shades & CNG/EV station shelters",
          "Industrial sheds, factory roofing & truss structures",
          "Subcontract steelwork for EPC, energy, infrastructure & corporate projects (single GST invoice)",
          "Car/two-wheeler parking canopies & farmhouse gazebos",
          "AMC, GMC & school campus canopies, window grills, railings & staircases",
          "Warehouse cantilevered pipe racks, MS safety doors, chokhat frames & sliding gates",
        ],
        serviceAreas: [
          "Ahmedabad",
          "Nava Naroda",
          "Naroda GIDC",
          "Odhav GIDC",
          "Vatva GIDC",
          "Sanand & Changodar GIDC",
          "Gandhinagar & GIFT City",
          "Vadodara",
          "Bharuch",
          "Surat",
          "Rajkot",
          "Dholera SIR",
          "Mundra & Kutch",
          "Gujarat-wide",
        ],
      }),
    },
    {
      name: "get_business_contact",
      description:
        "Returns MJ Fabrication's workshop address, phone number, email, business hours, and GSTIN.",
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: () => ({
        name: COMPANY.name,
        established: COMPANY.established,
        gstin: COMPANY.gstin,
        phone: COMPANY.phoneDisplay,
        email: COMPANY.email,
        hours: COMPANY.hoursShort,
        address: COMPANY.address.full,
        website: "https://mjfabrication.in/",
        contactPage: "https://mjfabrication.in/contact",
        termsPage: "https://mjfabrication.in/terms",
      }),
    },
    {
      name: "build_whatsapp_quote_link",
      description:
        "Builds a pre-filled WhatsApp quote link for a steel fabrication inquiry.",
      inputSchema: {
        type: "object",
        properties: {
          projectType: {
            type: "string",
            description: "Type of structure (e.g., petrol pump shade, industrial shed, gate, railings).",
          },
          location: {
            type: "string",
            description: "Project city or industrial estate in Gujarat.",
          },
          details: {
            type: "string",
            description: "Approximate dimensions or brief project notes.",
          },
        },
        required: ["projectType"],
      },
      execute: (args) => {
        const projectType = String(args.projectType || "steel fabrication work").trim();
        const location = args.location ? ` in ${String(args.location).trim()}` : "";
        const details = args.details ? ` Details: ${String(args.details).trim()}` : "";
        const message = `Hello MJ Fabrication, I would like a quote for ${projectType}${location}.${details}`;
        return {
          url: COMPANY.buildWhatsAppUrl(message),
          message,
        };
      },
    },
  ];

  for (const tool of tools) {
    try {
      ctx.registerTool(tool);
    } catch {
      // Ignore individual registration failures on partial browser implementations
    }
  }
}
