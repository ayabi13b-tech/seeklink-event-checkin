-- ============================================================
-- Opportunity Connect 2026 Check-in System
-- MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS opportunity_connect_2026
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE opportunity_connect_2026;

-- ------------------------------------------------------------
-- Table: admins
-- Single admin account for the system (no public registration)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table: attendees
-- Stores every registered attendee, their QR token and
-- check-in status
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  registration_id VARCHAR(20) NOT NULL UNIQUE,
  fullname VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(30),
  gender VARCHAR(20),
  institution VARCHAR(150),
  qr_token VARCHAR(36) NOT NULL UNIQUE,
  qr_generated BOOLEAN NOT NULL DEFAULT FALSE,
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  checked_in_time DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_email (email),
  INDEX idx_registration_id (registration_id),
  INDEX idx_qr_token (qr_token),
  INDEX idx_checked_in (checked_in)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table: counters
-- Keeps track of the last used registration number so IDs
-- (OC2026-001, OC2026-002, ...) always increment correctly,
-- even across server restarts.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS counters (
  name VARCHAR(50) PRIMARY KEY,
  value INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

INSERT INTO counters (name, value)
VALUES ('registration_id', 0)
ON DUPLICATE KEY UPDATE name = name;

-- ------------------------------------------------------------
-- NOTE: The admin account is NOT created here.
-- Run "node server/utils/seedAdmin.js" after installing the
-- backend (Step: Installation Guide) to create the single admin
-- account using the username/password you set in server/.env.
-- This guarantees the password hash is generated correctly on
-- your machine, instead of relying on a hash written in this file.
-- ------------------------------------------------------------
