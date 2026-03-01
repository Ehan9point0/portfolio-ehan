-- Portfolio Ehan - Database Schema
-- Jalankan script ini di MySQL untuk membuat database dan tabel

CREATE DATABASE IF NOT EXISTS portfolio_ehan;
USE portfolio_ehan;

-- Tabel Admin (untuk login)
CREATE TABLE admin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Projects
CREATE TABLE projects (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  media_type ENUM('image', 'video', 'audio') NOT NULL DEFAULT 'image',
  media_path VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Comments (relasi ke projects)
CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  visitor_name VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_project_id (project_id)
);

-- Insert admin default: jalankan seed setelah schema (password: admin123)
-- INSERT dilakukan lewat backend/database/seed.js
