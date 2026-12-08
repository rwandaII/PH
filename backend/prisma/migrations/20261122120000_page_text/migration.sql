-- Words on the website that staff changed (Dashboard → Pages). A word with no row shows its original text.
CREATE TABLE `page_text` (
  `key` VARCHAR(120) NOT NULL,
  `value` TEXT NOT NULL,
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
