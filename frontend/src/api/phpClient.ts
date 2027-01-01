/**
 * MJ Fabrication — Typed PHP 8 + MySQL Same-Origin API Client
 * Uses HttpOnly bcrypt session cookies (`credentials: "same-origin"`).
 */

const API_BASE = "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "same-origin",
    headers,
  });

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    if (!res.ok) {
      throw new ApiError(`Server error (${res.status})`, res.status);
    }
    throw new ApiError(
      "PHP API did not return JSON. Make sure you are running on a PHP-enabled server with /api/config.php configured.",
      res.status
    );
  }

  const json = (await res.json()) as T & { success?: boolean; error?: string };
  if (!res.ok || json.success === false) {
    throw new ApiError(json.error || `Request failed (${res.status})`, res.status);
  }
  return json;
}

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface AdminUser {
  id: number;
  username: string;
  displayName: string;
  email?: string | null;
  role: string;
}

export interface AdminUserRecord extends AdminUser {
  lastLogin?: string | null;
  createdAt?: string | null;
}

export interface CompanyProfileData {
  id?: number;
  business_name: string;
  tagline: string;
  gstin: string;
  pan?: string;
  state_code: string;
  state_name: string;
  address: string;
  phone: string;
  email: string;
  bank_name: string;
  bank_account: string;
  bank_ifsc: string;
  bank_branch: string;
  quote_prefix: string;
  invoice_prefix: string;
  challan_prefix: string;
  bill_prefix: string;
  terms: string;
}

export type EnquiryStatus = "new" | "contacted" | "quoted" | "won" | "lost";

export type BlogStatus = "draft" | "published";

export interface BlogPostRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image_url: string;
  image_prompt?: string | null;
  author: string;
  status: BlogStatus;
  published_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface EnquiryRecord {
  id: number;
  name: string;
  phone: string;
  email: string;
  project_type: string;
  description: string;
  budget_range: string;
  status: EnquiryStatus;
  admin_notes: string | null;
  converted_document_id: number | null;
  created_at: string;
}

export type PartyType = "client" | "vendor" | "both";

export interface PartyRecord {
  id: number;
  party_type: PartyType;
  name: string;
  company_name: string;
  phone: string;
  phone_work?: string;
  email: string;
  gstin: string;
  gst_type?: string;
  pan?: string;
  state_code: string;
  address: string;
  opening_balance: number;
  payment_terms?: string;
  discount_percent?: number;
  credit_limit?: number;
  tags?: string;
  billing_attention?: string;
  billing_city?: string;
  billing_pincode?: string;
  billing_country?: string;
  shipping_attention?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_state_code?: string;
  shipping_gstin?: string;
  shipping_pincode?: string;
  shipping_country?: string;
  bank_name?: string;
  bank_branch?: string;
  bank_ifsc?: string;
  bank_account?: string;
  notes: string;
  total_invoiced?: number;
  total_billed?: number;
  total_received?: number;
  total_paid?: number;
  balance?: number;
  created_at?: string;
}

export interface LedgerEntry {
  tx_date: string;
  entry_type: string;
  label: string;
  reference: string;
  debit: number;
  credit: number;
  balance: number;
  payment_id?: number;
}

export interface MaterialRecord {
  id: number;
  name: string;
  category: string;
  sku: string;
  hsn_code: string;
  unit: string;
  grade_spec: string;
  stock_qty: number;
  min_stock_qty: number;
  buy_rate: number;
  sell_rate: number;
  gst_rate: number;
  notes: string;
  is_low?: boolean;
  stock_value?: number;
}

export interface MaterialMovement {
  id: number;
  material_id: number;
  material_name: string;
  unit: string;
  movement_type: "in" | "out" | "adjust";
  qty: number;
  unit_rate: number;
  note: string;
  movement_date: string;
  created_at: string;
}

export type DocType = "quotation" | "invoice" | "challan" | "vendor_bill";

export type DocStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "unpaid"
  | "partially_paid"
  | "paid"
  | "overdue"
  | "converted"
  | "cancelled";

export interface DocumentItemInput {
  material_id?: number | null;
  item_name: string;
  description?: string;
  hsn_code?: string;
  quantity: number;
  unit: string;
  rate: number;
  discount_percent: number;
  gst_rate: number;
}

export interface DocumentItemRecord extends DocumentItemInput {
  id: number;
  taxable_amount: number;
  tax_amount: number;
  total_amount: number;
}

export interface PaymentRecord {
  id: number;
  party_id: number;
  document_id: number | null;
  direction: "in" | "out";
  amount: number;
  payment_date: string;
  payment_mode: "cash" | "upi" | "bank" | "cheque";
  reference_no: string;
  notes: string;
}

export interface DocumentSummary {
  id: number;
  doc_type: DocType;
  doc_number: string;
  financial_year: string;
  party_id: number;
  party_name: string;
  party_company?: string;
  party_phone?: string;
  party_email?: string;
  party_gstin?: string;
  party_state_code?: string;
  party_address?: string;
  doc_date: string;
  due_date: string;
  place_of_supply: string;
  is_interstate: number;
  subtotal: number;
  discount_total: number;
  taxable_total: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  round_off: number;
  grand_total: number;
  paid_amount: number;
  status: DocStatus;
  site_name: string;
  notes: string;
  terms: string;
}

export interface DocumentDetail extends DocumentSummary {
  items: DocumentItemRecord[];
  payments: PaymentRecord[];
  items_missing?: boolean;
}

export interface WorkerRecord {
  id: number;
  name: string;
  phone: string;
  role_skill: string;
  wage_type: "daily" | "monthly";
  wage_rate: number;
  join_date: string;
  status: "active" | "inactive";
  notes: string;
  month_days_worked?: number;
  month_absent?: number;
  month_ot_hours?: number;
  month_earned?: number;
  month_advances?: number;
  month_payouts?: number;
  month_deductions?: number;
  month_net_due?: number;
}

export interface AttendanceRow {
  worker_id: number;
  name: string;
  role_skill: string;
  wage_type: "daily" | "monthly";
  wage_rate: number;
  status: "present" | "half_day" | "absent" | null;
  overtime_hours: number | null;
  site_note: string | null;
}

export interface WorkerTransaction {
  id: number;
  worker_id: number;
  worker_name: string;
  tx_type: "advance" | "payout" | "bonus" | "deduction";
  amount: number;
  tx_date: string;
  payment_mode: "cash" | "upi" | "bank";
  notes: string;
}

export interface AttendanceCalendarDay {
  work_date: string;
  present_count: number;
  half_day_count: number;
  absent_count: number;
  total_marked: number;
}

export type TeamPricingMode =
  | "fixed"
  | "per_sqft"
  | "per_kg"
  | "per_day"
  | "members_x_days";

export interface TeamRecord {
  id: number;
  team_name: string;
  leader_name: string;
  phone: string;
  work_specialty: string;
  default_rate: number;
  rate_unit: string;
  status: "active" | "inactive";
  notes: string;
  total_work?: number;
  total_paid?: number;
  balance_due?: number;
  jobs_count?: number;
}

export interface TeamJobRecord {
  id: number;
  team_id: number;
  site_name: string;
  work_date: string;
  pricing_mode: TeamPricingMode;
  qty: number;
  members: number;
  rate: number;
  total_amount: number;
  status: "active" | "completed";
  notes: string;
}

export interface TeamPaymentRecord {
  id: number;
  team_id: number;
  job_id: number | null;
  tx_type: "advance" | "payout";
  amount: number;
  payment_date: string;
  payment_mode: "cash" | "upi" | "bank";
  notes: string;
}

export interface DashboardData {
  month: string;
  kpis: {
    month_sales: number;
    month_collected: number;
    month_vendor_bills: number;
    total_receivable: number;
    total_payable: number;
    open_quotes: number;
    new_enquiries: number;
    low_stock: number;
    active_workers: number;
    stock_value: number;
  };
  recent_documents: Array<{
    id: number;
    doc_type: DocType;
    doc_number: string;
    doc_date: string;
    grand_total: number;
    paid_amount: number;
    status: DocStatus;
    party_name: string;
  }>;
  recent_enquiries: Array<{
    id: number;
    name: string;
    phone: string;
    project_type: string;
    status: EnquiryStatus;
    created_at: string;
  }>;
}

export interface GstReportBucket {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  count: number;
}

export interface GstReportBucket {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  count: number;
  b2b_count?: number;
  b2c_count?: number;
}

export interface GstReportData {
  period?: "month" | "fy";
  month: string;
  fy?: string;
  period_label?: string;
  available_fys?: string[];
  sales: GstReportBucket;
  purchases: GstReportBucket;
  net_gst_payable: number;
  trend: Array<{
    ym: string;
    sales: number;
    vendor_bills: number;
  }>;
}

/* -------------------------------------------------------------------------- */
/*                               API Modules                                  */
/* -------------------------------------------------------------------------- */

export const authApi = {
  restore: () =>
    request<{ authenticated: boolean; user: AdminUser | null }>("/session.php"),
  login: (username: string, password: string) =>
    request<{ authenticated: boolean; user: AdminUser }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "login", username, password }),
    }),
  logout: () =>
    request<{ success: boolean }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "logout" }),
    }),
  setup: (payload: {
    username: string;
    password: string;
    display_name?: string;
    setup_token?: string;
  }) =>
    request<{ message: string }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "setup", ...payload }),
    }),
  changePassword: (current_password: string, new_password: string) =>
    request<{ message: string }>("/session.php", {
      method: "POST",
      body: JSON.stringify({
        action: "change_password",
        current_password,
        new_password,
      }),
    }),
  listUsers: () =>
    request<{ data: AdminUserRecord[] }>("/session.php?action=users"),
  createUser: (payload: {
    username: string;
    display_name: string;
    email?: string;
    role: "owner" | "accountant" | "staff";
    password: string;
  }) =>
    request<{ message: string; data: AdminUserRecord }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "create_user", ...payload }),
    }),
  updateUser: (payload: {
    id: number;
    display_name: string;
    email?: string;
    role: "owner" | "accountant" | "staff";
  }) =>
    request<{ message: string }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "update_user", ...payload }),
    }),
  resetUserPassword: (id: number, new_password: string) =>
    request<{ message: string }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "reset_password", id, new_password }),
    }),
  deleteUser: (id: number) =>
    request<{ message: string }>("/session.php", {
      method: "POST",
      body: JSON.stringify({ action: "delete_user", id }),
    }),
};

export const companyApi = {
  get: () => request<{ data: CompanyProfileData }>("/company.php"),
  save: (payload: CompanyProfileData) =>
    request<{ data: CompanyProfileData }>("/company.php", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const enquiriesApi = {
  submit: (payload: {
    name: string;
    phone: string;
    email?: string;
    project_type?: string;
    description?: string;
    budget_range?: string;
  }) =>
    request<{ id: number; message: string }>("/enquiries.php", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  list: (status?: string) =>
    request<{ data: EnquiryRecord[] }>(
      `/enquiries.php${status && status !== "all" ? `?status=${encodeURIComponent(status)}` : ""}`
    ),
  update: (id: number, status: EnquiryStatus, admin_notes: string) =>
    request<{ success: boolean }>(`/enquiries.php?id=${id}`, {
      method: "PUT",
      body: JSON.stringify({ status, admin_notes }),
    }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/enquiries.php?id=${id}`, {
      method: "DELETE",
    }),
};

export const blogApi = {
  listPublished: (category?: string) =>
    request<{ data: BlogPostRecord[] }>(
      `/blog.php${
        category && category !== "all"
          ? `?category=${encodeURIComponent(category)}`
          : ""
      }`
    ),
  getBySlug: (slug: string) =>
    request<{ data: BlogPostRecord }>(
      `/blog.php?slug=${encodeURIComponent(slug)}`
    ),
  listAll: () => request<{ data: BlogPostRecord[] }>("/blog.php?all=1"),
  create: (payload: Partial<BlogPostRecord>) =>
    request<{ id: number; slug: string; status: BlogStatus }>("/blog.php", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: Partial<BlogPostRecord>) =>
    request<{ success: boolean; slug: string; status: BlogStatus }>(
      `/blog.php?id=${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  remove: (id: number) =>
    request<{ success: boolean }>(`/blog.php?id=${id}`, {
      method: "DELETE",
    }),
  uploadImage: async (file: File): Promise<{ success: boolean; url: string }> => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await fetch(`${API_BASE}/blog.php?action=upload`, {
      method: "POST",
      credentials: "include",
      body: fd,
    });
    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      url?: string;
      error?: string;
    };
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Image upload failed");
    }
    return { success: true, url: data.url };
  },
  generateAiDraft: (opts: { topic?: string; category?: string } = {}) =>
    request<{
      data: {
        title: string;
        category: string;
        excerpt: string;
        content: string;
        image_prompt: string;
      };
    }>("/ai_draft.php", {
      method: "POST",
      body: JSON.stringify(opts),
    }),
};

export const partiesApi = {
  list: (type: "client" | "vendor" | "all" = "all") =>
    request<{ data: PartyRecord[] }>(`/parties.php?type=${type}`),
  ledger: (id: number) =>
    request<{
      party: PartyRecord;
      entries: LedgerEntry[];
      closing_balance: number;
    }>(`/parties.php?action=ledger&id=${id}`),
  create: (payload: Partial<PartyRecord>) =>
    request<{ id: number }>("/parties.php", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: Partial<PartyRecord>) =>
    request<{ success: boolean }>(`/parties.php?id=${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/parties.php?id=${id}`, {
      method: "DELETE",
    }),
};

export const materialsApi = {
  list: () => request<{ data: MaterialRecord[] }>("/materials.php"),
  movements: (id?: number) =>
    request<{ data: MaterialMovement[] }>(
      `/materials.php?action=movements${id ? `&id=${id}` : ""}`
    ),
  create: (payload: Partial<MaterialRecord>) =>
    request<{ id: number }>("/materials.php", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: Partial<MaterialRecord>) =>
    request<{ success: boolean }>(`/materials.php?id=${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  move: (payload: {
    material_id: number;
    movement_type: "in" | "out" | "adjust";
    qty: number;
    unit_rate?: number;
    movement_date?: string;
    note?: string;
  }) =>
    request<{ stock_qty: number }>("/materials.php?action=move", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/materials.php?id=${id}`, {
      method: "DELETE",
    }),
};

export const financeApi = {
  list: (type: "all" | DocType = "all") =>
    request<{ data: DocumentSummary[] }>(`/finance.php?type=${type}`),
  get: (id: number) =>
    request<{ data: DocumentDetail }>(`/finance.php?id=${id}`),
  create: (payload: {
    doc_type: DocType;
    doc_number?: string;
    party_id: number;
    doc_date: string;
    due_date?: string;
    place_of_supply?: string;
    site_name?: string;
    notes?: string;
    terms?: string;
    enquiry_id?: number | null;
    items: DocumentItemInput[];
  }) =>
    request<{ id: number; doc_number: string; grand_total: number }>(
      "/finance.php",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  update: (
    id: number,
    payload: {
      doc_type: DocType;
      doc_number?: string;
      party_id: number;
      doc_date: string;
      due_date?: string;
      place_of_supply?: string;
      site_name?: string;
      notes?: string;
      terms?: string;
      items: DocumentItemInput[];
    }
  ) =>
    request<{ id: number; doc_number: string; grand_total: number }>(
      `/finance.php?id=${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  convert: (source_id: number, target_type: "invoice" | "challan", doc_date?: string) =>
    request<{ id: number; doc_number: string }>("/finance.php?action=convert", {
      method: "POST",
      body: JSON.stringify({ source_id, target_type, doc_date }),
    }),
  recordPayment: (payload: {
    party_id: number;
    document_id?: number | null;
    direction: "in" | "out";
    amount: number;
    payment_date: string;
    payment_mode: "cash" | "upi" | "bank" | "cheque";
    reference_no?: string;
    notes?: string;
  }) =>
    request<{ id: number }>("/finance.php?action=record_payment", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deletePayment: (id: number) =>
    request<{ success: boolean }>(`/finance.php?action=delete_payment&id=${id}`, {
      method: "DELETE",
    }),
  bulkZipUrl: (opts: {
    ids?: number[];
    from?: string;
    to?: string;
    type?: "all" | DocType;
  }) => {
    const qs = new URLSearchParams({ action: "bulk_zip" });
    if (opts.ids && opts.ids.length > 0) qs.set("ids", opts.ids.join(","));
    else {
      if (opts.type) qs.set("type", opts.type);
      if (opts.from) qs.set("from", opts.from);
      if (opts.to) qs.set("to", opts.to);
    }
    return `${API_BASE}/finance.php?${qs.toString()}`;
  },
  updateStatus: (id: number, status: DocStatus) =>
    request<{ success: boolean }>(`/finance.php?id=${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/finance.php?id=${id}`, {
      method: "DELETE",
    }),
};

export const workersApi = {
  list: (month?: string) =>
    request<{ month: string; data: WorkerRecord[] }>(
      `/workers.php${month ? `?month=${encodeURIComponent(month)}` : ""}`
    ),
  attendance: (date: string) =>
    request<{ date: string; data: AttendanceRow[] }>(
      `/workers.php?action=attendance&date=${encodeURIComponent(date)}`
    ),
  attendanceMonth: (month: string) =>
    request<{ month: string; data: AttendanceCalendarDay[] }>(
      `/workers.php?action=attendance_month&month=${encodeURIComponent(month)}`
    ),
  saveAttendance: (
    work_date: string,
    records: Array<{
      worker_id: number;
      status: "present" | "half_day" | "absent";
      overtime_hours: number;
      site_note?: string;
    }>
  ) =>
    request<{ work_date: string }>("/workers.php?action=attendance", {
      method: "POST",
      body: JSON.stringify({ work_date, records }),
    }),
  teams: () => request<{ data: TeamRecord[] }>("/workers.php?action=teams"),
  teamDetail: (id: number) =>
    request<{
      team: TeamRecord;
      jobs: TeamJobRecord[];
      payments: TeamPaymentRecord[];
    }>(`/workers.php?action=team_detail&id=${id}`),
  saveTeam: (payload: Partial<TeamRecord>, id?: number) =>
    request<{ id?: number }>(
      id ? `/workers.php?action=team&id=${id}` : "/workers.php?action=team",
      {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      }
    ),
  deleteTeam: (id: number) =>
    request<{ success: boolean }>(`/workers.php?action=team&id=${id}`, {
      method: "DELETE",
    }),
  addTeamJob: (payload: {
    team_id: number;
    site_name: string;
    work_date: string;
    pricing_mode: TeamPricingMode;
    qty: number;
    members: number;
    rate: number;
    status?: "active" | "completed";
    notes?: string;
  }) =>
    request<{ id: number; total_amount: number }>(
      "/workers.php?action=team_job",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  updateTeamJob: (
    id: number,
    payload: {
      site_name: string;
      work_date: string;
      pricing_mode: TeamPricingMode;
      qty: number;
      members: number;
      rate: number;
      status?: "active" | "completed";
      notes?: string;
    }
  ) =>
    request<{ success: boolean; total_amount: number }>(
      `/workers.php?action=team_job&id=${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  deleteTeamJob: (id: number) =>
    request<{ success: boolean }>(`/workers.php?action=team_job&id=${id}`, {
      method: "DELETE",
    }),
  addTeamPayment: (payload: {
    team_id: number;
    job_id?: number | null;
    tx_type: "advance" | "payout";
    amount: number;
    payment_date: string;
    payment_mode: "cash" | "upi" | "bank";
    notes?: string;
  }) =>
    request<{ id: number }>("/workers.php?action=team_payment", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTeamPayment: (
    id: number,
    payload: {
      tx_type: "advance" | "payout";
      amount: number;
      payment_date: string;
      payment_mode: "cash" | "upi" | "bank";
      notes?: string;
    }
  ) =>
    request<{ success: boolean }>(
      `/workers.php?action=team_payment&id=${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  deleteTeamPayment: (id: number) =>
    request<{ success: boolean }>(`/workers.php?action=team_payment&id=${id}`, {
      method: "DELETE",
    }),
  transactions: (workerId?: number) =>
    request<{ data: WorkerTransaction[] }>(
      `/workers.php?action=transactions${workerId ? `&id=${workerId}` : ""}`
    ),
  addTransaction: (payload: {
    worker_id: number;
    tx_type: "advance" | "payout" | "bonus" | "deduction";
    amount: number;
    tx_date: string;
    payment_mode: "cash" | "upi" | "bank";
    notes?: string;
  }) =>
    request<{ id: number }>("/workers.php?action=transaction", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTransaction: (
    id: number,
    payload: {
      worker_id: number;
      tx_type: "advance" | "payout" | "bonus" | "deduction";
      amount: number;
      tx_date: string;
      payment_mode: "cash" | "upi" | "bank";
      notes?: string;
    }
  ) =>
    request<{ success: boolean }>(`/workers.php?action=transaction&id=${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteTransaction: (id: number) =>
    request<{ success: boolean }>(`/workers.php?action=transaction&id=${id}`, {
      method: "DELETE",
    }),
  create: (payload: Partial<WorkerRecord>) =>
    request<{ id: number }>("/workers.php", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: Partial<WorkerRecord>) =>
    request<{ success: boolean }>(`/workers.php?id=${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/workers.php?id=${id}`, {
      method: "DELETE",
    }),
};

export const reportsApi = {
  dashboard: (month?: string) =>
    request<DashboardData>(
      `/reports.php?action=dashboard${month ? `&month=${encodeURIComponent(month)}` : ""}`
    ),
  gst: (opts?: { period?: "month" | "fy"; month?: string; fy?: string }) => {
    const period = opts?.period || "month";
    const qs = new URLSearchParams({ action: "gst", period });
    if (period === "fy" && opts?.fy) qs.set("fy", opts.fy);
    else if (opts?.month) qs.set("month", opts.month);
    return request<GstReportData>(`/reports.php?${qs.toString()}`);
  },
  csvUrl: (
    type: "invoices" | "vendor_bills",
    period: "month" | "fy",
    month: string,
    fy: string
  ) =>
    `${API_BASE}/reports.php?action=export_csv&type=${type}&period=${period}&month=${encodeURIComponent(month)}&fy=${encodeURIComponent(fy)}`,
  gstrExportUrl: (opts: {
    returnType: "gstr1" | "gstr2";
    format: "excel" | "json";
    period: "month" | "fy";
    month: string;
    fy: string;
  }) =>
    `${API_BASE}/reports.php?action=gstr_export&return=${opts.returnType}&format=${opts.format}&period=${opts.period}&month=${encodeURIComponent(opts.month)}&fy=${encodeURIComponent(opts.fy)}`,
};

export function currentFinancialYear(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  return m >= 4 ? `${y}-${String(y + 1).slice(-2)}` : `${y - 1}-${String(y).slice(-2)}`;
}

/* -------------------------------------------------------------------------- */
/*                                 Helpers                                    */
/* -------------------------------------------------------------------------- */

export function formatINR(value: number | string | undefined | null): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "₹0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);
}

export function currentMonthISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export const INDIAN_STATES = [
  { code: "24", name: "Gujarat" },
  { code: "27", name: "Maharashtra" },
  { code: "08", name: "Rajasthan" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "07", name: "Delhi" },
  { code: "29", name: "Karnataka" },
  { code: "33", name: "Tamil Nadu" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "06", name: "Haryana" },
  { code: "03", name: "Punjab" },
  { code: "19", name: "West Bengal" },
  { code: "36", name: "Telangana" },
  { code: "32", name: "Kerala" },
  { code: "28", name: "Andhra Pradesh" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "18", name: "Assam" },
  { code: "10", name: "Bihar" },
  { code: "04", name: "Chandigarh" },
  { code: "22", name: "Chhattisgarh" },
  { code: "26", name: "Dadra And Nagar Haveli And Daman And Diu" },
  { code: "30", name: "Goa" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "01", name: "Jammu and Kashmir" },
  { code: "20", name: "Jharkhand" },
  { code: "38", name: "Ladakh" },
  { code: "31", name: "Lakshadweep" },
  { code: "14", name: "Manipur" },
  { code: "17", name: "Meghalaya" },
  { code: "15", name: "Mizoram" },
  { code: "13", name: "Nagaland" },
  { code: "21", name: "Odisha" },
  { code: "34", name: "Puducherry" },
  { code: "11", name: "Sikkim" },
  { code: "16", name: "Tripura" },
  { code: "05", name: "Uttarakhand" },
  { code: "35", name: "Andaman And Nicobar Islands" },
];
