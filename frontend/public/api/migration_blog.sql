-- MJ Fabrication — Blog / Workshop Updates Table
-- Run once in Hostinger phpMyAdmin (optional: blog.php also creates it safely if missing).

CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(180) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Steel Fabrication',
  `excerpt` VARCHAR(400) NOT NULL DEFAULT '',
  `content` LONGTEXT NOT NULL,
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `image_prompt` TEXT NULL,
  `author` VARCHAR(100) NOT NULL DEFAULT 'MJ Fabrication Team',
  `status` ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_blog_slug` (`slug`),
  KEY `idx_blog_status_pub` (`status`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
