#!/usr/bin/env bash
# Build and upload to your server over FTPS (koncepcja §14). Needs lftp (brew install lftp).
# Fill in .env.deploy (git-ignored) first — see .env.deploy.example.
set -euo pipefail
cd "$(dirname "$0")/.."
source .env.deploy
npm run build
lftp -u "$FTP_USER","$FTP_PASS" "ftp://$FTP_HOST" <<LFTP
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate ${FTP_VERIFY_CERT:-yes}
mirror --reverse --only-newer --delete --verbose --exclude-glob api/ dist/ "$FTP_DIR"
mirror --reverse --only-newer --verbose --exclude-glob config.php --exclude-glob config.example.php api/ "$FTP_DIR/api"
bye
LFTP
echo "Deployed. Remember: api/config.php is uploaded once by hand (it is never mirrored)."
