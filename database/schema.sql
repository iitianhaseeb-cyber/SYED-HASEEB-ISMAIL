CREATE DATABASE IF NOT EXISTS haseeb_portfolio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE haseeb_portfolio;

CREATE TABLE IF NOT EXISTS projects (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(100) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(80) DEFAULT NULL,
  technologies JSON NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  live_url VARCHAR(500) DEFAULT NULL,
  github_url VARCHAR(500) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_featured_order (is_featured, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS skills (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(80) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_skills_name_category (name, category),
  KEY idx_skills_category_order (category, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  ip_hash CHAR(64) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS certifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  issuer VARCHAR(160) DEFAULT NULL,
  description VARCHAR(500) DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  verification_url VARCHAR(500) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_certifications_order (sort_order)
) ENGINE=InnoDB;

-- Idempotent sample content. Replace or extend through controlled database administration.
INSERT INTO projects (slug, title, description, category, technologies, sort_order)
VALUES
  ('ai-world-h7', 'AI WORLD H7', 'A technology blog and digital content platform exploring AI and technology topics.', 'Content platform', JSON_ARRAY('Web', 'Digital content'), 1),
  ('devoriq-tech-solutions', 'Devoriq Tech Solutions', 'An independently started digital solutions initiative focused on practical technology and creative services.', 'Digital solutions', JSON_ARRAY('Technology', 'Creative services'), 2),
  ('personal-portfolio', 'Personal Portfolio Website', 'A responsive portfolio project bringing profile, skills, projects and contact into one full-stack website.', 'Web development', JSON_ARRAY('HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MySQL'), 3)
ON DUPLICATE KEY UPDATE
  title = VALUES(title), description = VALUES(description), category = VALUES(category),
  technologies = VALUES(technologies), sort_order = VALUES(sort_order);

INSERT INTO skills (name, category, sort_order)
VALUES
  ('HTML5', 'Frontend', 1), ('CSS3', 'Frontend', 2), ('JavaScript', 'Frontend', 3),
  ('Node.js', 'Backend', 1), ('Express.js', 'Backend', 2),
  ('MySQL', 'Database', 1),
  ('Python', 'Tools & creative', 1), ('Git', 'Tools & creative', 2), ('GitHub', 'Tools & creative', 3),
  ('Canva', 'Tools & creative', 4), ('Figma', 'Tools & creative', 5), ('MS Office', 'Tools & creative', 6),
  ('Video Editing', 'Tools & creative', 7), ('Digital Content Creation', 'Tools & creative', 8)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

INSERT INTO certifications (title, issuer, sort_order)
VALUES
  ('Data Science & AI', 'IIT Madras CODE', 1),
  ('AI For All', NULL, 2),
  ('Cyber Security Awareness Pledge', NULL, 3),
  ('Ethical Hacking Professional', 'Itronix', 4),
  ('Digital Marketing Associate', 'Itronix', 5),
  ('Google Gemini Certified Student', NULL, 6)
ON DUPLICATE KEY UPDATE issuer = VALUES(issuer), sort_order = VALUES(sort_order);
