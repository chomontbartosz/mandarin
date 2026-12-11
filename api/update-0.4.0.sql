-- Update for an existing database (version 0.4.0). Run once in phpMyAdmin → SQL.

-- Word reports from "Report a problem" (no account needed). Added in 0.4.0.
CREATE TABLE IF NOT EXISTS reports (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  word       VARCHAR(80) NOT NULL,
  kind       VARCHAR(20) NOT NULL,
  note       VARCHAR(500) NOT NULL DEFAULT '',
  created    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (word, kind)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
