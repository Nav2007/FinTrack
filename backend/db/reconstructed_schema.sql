-- Reconstructed baseline schema; no original schema dump was available.
-- ASSUMPTIONS (verify against any surviving DB): MySQL 8.0/InnoDB; unsigned INT
-- auto-increment IDs; utf8mb4_unicode_ci; money fields were FLOAT before hardening;
-- users.last_name/profile_photo nullable; categories.user_id nullable for global rows;
-- remaining listed business fields non-null;
-- account/profile currencies CHAR(3) default INR; account is_archived false;
-- created_at CURRENT_TIMESTAMP; enum values match current Zod/API values; color is
-- VARCHAR(32); users.first_name VARCHAR(100), username VARCHAR(20), email VARCHAR(255),
-- password_hash VARCHAR(255); transaction_datetime is DATETIME; account_id is polymorphic
-- across general_accounts and credit_accounts and therefore has no single-table FK.
-- The hardening migration converts all money columns to DECIMAL(15,2), adds the requested
-- foreign keys, unique constraints, and transaction indexes. No category names were
-- specified by source code; seed names are proposed defaults, not recovered requirements.

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NULL,
  username VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  profile_photo TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE general_accounts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  name VARCHAR(50) NOT NULL,
  opening_balance FLOAT NOT NULL DEFAULT 0,
  current_balance FLOAT NOT NULL DEFAULT 0,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  color VARCHAR(32) NOT NULL,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE credit_accounts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  name VARCHAR(50) NOT NULL,
  credit_limit FLOAT NOT NULL,
  opening_outstanding FLOAT NOT NULL DEFAULT 0,
  current_outstanding FLOAT NOT NULL DEFAULT 0,
  due_day TINYINT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  color VARCHAR(32) NOT NULL,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  type ENUM('income', 'expense') NOT NULL,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transactions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  account_type ENUM('general', 'credit') NOT NULL,
  account_id INT UNSIGNED NOT NULL,
  transaction_type ENUM('income', 'expense') NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  amount FLOAT NOT NULL,
  description VARCHAR(255) NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  transaction_datetime DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
