-- MJ Fabrication — MySQL 8 / MariaDB Schema (utf8mb4)
-- Import this file once in phpMyAdmin or MySQL CLI before using /admin.

CREATE DATABASE IF NOT EXISTS mj_fabrication
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mj_fabrication;

-- 1. Admin Users (bcrypt hashed passwords, HttpOnly session auth)
CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) DEFAULT '',
  role ENUM('owner','accountant','staff') NOT NULL DEFAULT 'owner',
  last_login DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Company Profile (single-row config used on Quotes, Invoices & Challans)
CREATE TABLE IF NOT EXISTS company_profile (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  business_name VARCHAR(150) NOT NULL DEFAULT 'MJ Fabrication',
  tagline VARCHAR(255) DEFAULT 'Industrial & Commercial Steel Fabrication',
  gstin VARCHAR(20) DEFAULT '',
  pan VARCHAR(20) DEFAULT '',
  state_code CHAR(2) NOT NULL DEFAULT '24',
  state_name VARCHAR(80) NOT NULL DEFAULT 'Gujarat',
  address TEXT,
  phone VARCHAR(40) DEFAULT '',
  email VARCHAR(150) DEFAULT '',
  bank_name VARCHAR(120) DEFAULT '',
  bank_account VARCHAR(60) DEFAULT '',
  bank_ifsc VARCHAR(20) DEFAULT '',
  bank_branch VARCHAR(120) DEFAULT '',
  quote_prefix VARCHAR(20) NOT NULL DEFAULT 'MJF/QT',
  invoice_prefix VARCHAR(20) NOT NULL DEFAULT 'MJF/INV',
  challan_prefix VARCHAR(20) NOT NULL DEFAULT 'MJF/CH',
  bill_prefix VARCHAR(20) NOT NULL DEFAULT 'MJF/BILL',
  terms TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO company_profile (id, business_name, state_code, state_name, terms)
VALUES (
  1,
  'MJ Fabrication',
  '24',
  'Gujarat',
  '1. Prices valid for 15 days from quotation date.\n2. Material and GST charged as applicable.\n3. Delivery & site erection timelines depend on site readiness.\n4. Subject to local jurisdiction.'
);

-- 3. Unified Parties (Clients & Local Vendors)
CREATE TABLE IF NOT EXISTS parties (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  party_type ENUM('client','vendor','both') NOT NULL DEFAULT 'client',
  name VARCHAR(150) NOT NULL,
  company_name VARCHAR(150) DEFAULT '',
  phone VARCHAR(40) DEFAULT '',
  email VARCHAR(150) DEFAULT '',
  gstin VARCHAR(20) DEFAULT '',
  state_code CHAR(2) NOT NULL DEFAULT '24',
  address TEXT,
  opening_balance DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_parties_type (party_type),
  INDEX idx_parties_name (name)
) ENGINE=InnoDB;

-- 4. Materials & Fabrication Stock Catalog
CREATE TABLE IF NOT EXISTS materials (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Raw Steel',
  sku VARCHAR(60) DEFAULT '',
  hsn_code VARCHAR(20) DEFAULT '',
  unit VARCHAR(20) NOT NULL DEFAULT 'kg',
  grade_spec VARCHAR(120) DEFAULT '',
  stock_qty DECIMAL(14,3) NOT NULL DEFAULT 0.000,
  min_stock_qty DECIMAL(14,3) NOT NULL DEFAULT 0.000,
  buy_rate DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  sell_rate DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  gst_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_materials_category (category)
) ENGINE=InnoDB;

-- 5. Material Stock Movement Log (Stock In / Issued to Job / Adjustment)
CREATE TABLE IF NOT EXISTS material_movements (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  material_id INT UNSIGNED NOT NULL,
  movement_type ENUM('in','out','adjust') NOT NULL,
  qty DECIMAL(14,3) NOT NULL,
  unit_rate DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  reference_type VARCHAR(40) DEFAULT 'manual',
  reference_id INT UNSIGNED NULL,
  note VARCHAR(255) DEFAULT '',
  movement_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_material FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE CASCADE,
  INDEX idx_mov_material_date (material_id, movement_date)
) ENGINE=InnoDB;

-- 6. Billing Documents (Quotations, Invoices, Delivery Challans, Vendor Bills)
CREATE TABLE IF NOT EXISTS documents (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  doc_type ENUM('quotation','invoice','challan','vendor_bill') NOT NULL,
  doc_number VARCHAR(50) NOT NULL,
  financial_year VARCHAR(10) NOT NULL,
  party_id INT UNSIGNED NOT NULL,
  doc_date DATE NOT NULL,
  due_date DATE NULL,
  place_of_supply CHAR(2) NOT NULL DEFAULT '24',
  is_interstate TINYINT(1) NOT NULL DEFAULT 0,
  subtotal DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  discount_total DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  taxable_total DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  cgst_total DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  sgst_total DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  igst_total DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  round_off DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  status ENUM('draft','sent','accepted','unpaid','partially_paid','paid','overdue','converted','cancelled') NOT NULL DEFAULT 'draft',
  converted_from_id INT UNSIGNED NULL,
  site_name VARCHAR(160) DEFAULT '',
  notes TEXT,
  terms TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_doc_type_number_fy (doc_type, doc_number, financial_year),
  CONSTRAINT fk_doc_party FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE RESTRICT,
  INDEX idx_doc_type_date (doc_type, doc_date),
  INDEX idx_doc_party (party_id),
  INDEX idx_doc_status (status)
) ENGINE=InnoDB;

-- 7. Document Line Items
CREATE TABLE IF NOT EXISTS document_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  document_id INT UNSIGNED NOT NULL,
  material_id INT UNSIGNED NULL,
  item_name VARCHAR(200) NOT NULL,
  description VARCHAR(255) DEFAULT '',
  hsn_code VARCHAR(20) DEFAULT '',
  quantity DECIMAL(14,3) NOT NULL DEFAULT 1.000,
  unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
  rate DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  taxable_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  gst_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  tax_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_item_doc FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_mat FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL,
  INDEX idx_item_doc (document_id)
) ENGINE=InnoDB;

-- 8. Client Receipts & Vendor Payments (Atomic Ledger)
CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  party_id INT UNSIGNED NOT NULL,
  document_id INT UNSIGNED NULL,
  direction ENUM('in','out') NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_mode ENUM('cash','upi','bank','cheque') NOT NULL DEFAULT 'bank',
  reference_no VARCHAR(100) DEFAULT '',
  notes VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_party FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE RESTRICT,
  CONSTRAINT fk_pay_doc FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL,
  INDEX idx_pay_party_date (party_id, payment_date),
  INDEX idx_pay_doc (document_id)
) ENGINE=InnoDB;

-- 9. Workers Directory (Monthly salaried + Daily wage workers)
CREATE TABLE IF NOT EXISTS workers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) DEFAULT '',
  role_skill VARCHAR(80) NOT NULL DEFAULT 'Welder',
  wage_type ENUM('daily','monthly') NOT NULL DEFAULT 'monthly',
  wage_rate DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  join_date DATE NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 10. Worker Daily Attendance
CREATE TABLE IF NOT EXISTS worker_attendance (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  worker_id INT UNSIGNED NOT NULL,
  work_date DATE NOT NULL,
  status ENUM('present','half_day','absent') NOT NULL DEFAULT 'present',
  overtime_hours DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  site_note VARCHAR(160) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_worker_day (worker_id, work_date),
  CONSTRAINT fk_att_worker FOREIGN KEY (worker_id) REFERENCES workers(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Worker Advances (Upad), Payouts, Bonuses & Deductions
CREATE TABLE IF NOT EXISTS worker_transactions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  worker_id INT UNSIGNED NOT NULL,
  tx_type ENUM('advance','payout','bonus','deduction') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  tx_date DATE NOT NULL,
  payment_mode ENUM('cash','upi','bank') NOT NULL DEFAULT 'cash',
  notes VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wtx_worker FOREIGN KEY (worker_id) REFERENCES workers(id) ON DELETE CASCADE,
  INDEX idx_wtx_worker_date (worker_id, tx_date)
) ENGINE=InnoDB;

-- 12. Website Inquiry Form Submissions
CREATE TABLE IF NOT EXISTS enquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(150) DEFAULT '',
  project_type VARCHAR(120) DEFAULT '',
  description TEXT,
  budget_range VARCHAR(80) DEFAULT '',
  status ENUM('new','contacted','quoted','won','lost') NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  converted_document_id INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_enq_status (status),
  INDEX idx_enq_created (created_at)
) ENGINE=InnoDB;

-- 13. Hired Teams / External Fabrication Contractors
CREATE TABLE IF NOT EXISTS teams (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  team_name VARCHAR(140) NOT NULL,
  leader_name VARCHAR(120) DEFAULT '',
  phone VARCHAR(40) DEFAULT '',
  work_specialty VARCHAR(120) DEFAULT 'Shed Erection',
  default_rate DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  rate_unit VARCHAR(40) DEFAULT 'fixed',
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 14. Hired Team Work Orders / Assigned Site Jobs
CREATE TABLE IF NOT EXISTS team_jobs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  team_id INT UNSIGNED NOT NULL,
  site_name VARCHAR(160) NOT NULL,
  work_date DATE NOT NULL,
  pricing_mode ENUM('fixed','per_sqft','per_kg','per_day','members_x_days') NOT NULL DEFAULT 'fixed',
  qty DECIMAL(12,2) NOT NULL DEFAULT 1.00,
  members INT UNSIGNED NOT NULL DEFAULT 1,
  rate DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  status ENUM('active','completed') NOT NULL DEFAULT 'active',
  notes VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tjob_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  INDEX idx_tjob_team (team_id)
) ENGINE=InnoDB;

-- 15. Hired Team Payments & Advances
CREATE TABLE IF NOT EXISTS team_payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  team_id INT UNSIGNED NOT NULL,
  job_id INT UNSIGNED NULL,
  tx_type ENUM('advance','payout') NOT NULL DEFAULT 'payout',
  amount DECIMAL(14,2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_mode ENUM('cash','upi','bank') NOT NULL DEFAULT 'bank',
  notes VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tpay_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_tpay_job FOREIGN KEY (job_id) REFERENCES team_jobs(id) ON DELETE SET NULL,
  INDEX idx_tpay_team (team_id, payment_date)
) ENGINE=InnoDB;
