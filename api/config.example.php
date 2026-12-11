<?php
// Copy to config.php (git-ignored, blocked by .htaccess) and fill in your MySQL details.
return [
  'dsn'  => 'mysql:host=localhost;dbname=mandarin;charset=utf8mb4',
  'user' => 'mandarin_user',
  'pass' => 'change-me',
  // Optional: a long random string; lets you read word reports (GET ?a=reports with header X-Admin-Key).
  'admin_key' => '',
];
