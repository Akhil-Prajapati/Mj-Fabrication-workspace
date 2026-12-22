-- ============================================================================
-- MJ Fabrication — Optional Zybra Customer & Vendor Fields Migration
-- Safe to run once in Hostinger phpMyAdmin on database u223508540_mjfab.
-- Note: parties.php safely checks which columns exist so nothing breaks
-- before or after running this file.
-- ============================================================================

ALTER TABLE parties
  ADD COLUMN gst_type VARCHAR(40) NOT NULL DEFAULT 'Regular' AFTER gstin,
  ADD COLUMN pan VARCHAR(20) NOT NULL DEFAULT '' AFTER gst_type,
  ADD COLUMN phone_work VARCHAR(40) NOT NULL DEFAULT '' AFTER phone,
  ADD COLUMN payment_terms VARCHAR(40) NOT NULL DEFAULT 'Due on Receipt' AFTER opening_balance,
  ADD COLUMN discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00 AFTER payment_terms,
  ADD COLUMN credit_limit DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER discount_percent,
  ADD COLUMN tags VARCHAR(255) NOT NULL DEFAULT '' AFTER credit_limit,
  ADD COLUMN billing_attention VARCHAR(120) NOT NULL DEFAULT '' AFTER address,
  ADD COLUMN billing_city VARCHAR(100) NOT NULL DEFAULT '' AFTER billing_attention,
  ADD COLUMN billing_pincode VARCHAR(20) NOT NULL DEFAULT '' AFTER billing_city,
  ADD COLUMN billing_country VARCHAR(60) NOT NULL DEFAULT 'India' AFTER billing_pincode,
  ADD COLUMN shipping_attention VARCHAR(120) NOT NULL DEFAULT '' AFTER billing_country,
  ADD COLUMN shipping_address TEXT NULL AFTER shipping_attention,
  ADD COLUMN shipping_city VARCHAR(100) NOT NULL DEFAULT '' AFTER shipping_address,
  ADD COLUMN shipping_state_code CHAR(2) NOT NULL DEFAULT '24' AFTER shipping_city,
  ADD COLUMN shipping_gstin VARCHAR(20) NOT NULL DEFAULT '' AFTER shipping_state_code,
  ADD COLUMN shipping_pincode VARCHAR(20) NOT NULL DEFAULT '' AFTER shipping_gstin,
  ADD COLUMN shipping_country VARCHAR(60) NOT NULL DEFAULT 'India' AFTER shipping_pincode,
  ADD COLUMN bank_name VARCHAR(150) NOT NULL DEFAULT '' AFTER shipping_country,
  ADD COLUMN bank_branch VARCHAR(120) NOT NULL DEFAULT '' AFTER bank_name,
  ADD COLUMN bank_ifsc VARCHAR(30) NOT NULL DEFAULT '' AFTER bank_branch,
  ADD COLUMN bank_account VARCHAR(60) NOT NULL DEFAULT '' AFTER bank_ifsc;
