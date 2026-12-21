-- MJ Fabrication — Migration for Existing DB: Default Monthly Workers + Hired Teams
-- Import this file once in phpMyAdmin into your existing database (u223508540_mjfab).
-- Safe to run on live DB (does NOT delete any existing data).

SET NAMES utf8mb4;

ALTER TABLE workers
  MODIFY COLUMN wage_type ENUM('daily','monthly') NOT NULL DEFAULT 'monthly';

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
