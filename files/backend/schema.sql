-- ============================================
-- Blog App - MySQL Schema
-- Run this in your MySQL client before starting
-- ============================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS blog_app;

-- Step 2: Select it
USE blog_app;

-- Step 3: Create the posts table
CREATE TABLE IF NOT EXISTS posts (
  id         INT           NOT NULL AUTO_INCREMENT,
  title      VARCHAR(255)  NOT NULL,
  content    TEXT          NOT NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- (Optional) Seed with a sample post so the UI isn't empty on first run
INSERT INTO posts (title, content) VALUES
  ('Welcome to the Blog', 'This is your first post. Edit or delete it, then create your own!');
