#!/usr/bin/env bash
# Pasang konfigurasi nginx port 80 untuk cardiomegaly.idosiregar.my.id di aaPanel Nginx.
# Jalankan: sudo bash /home/ido/cardiomegaly/deploy/install-nginx.sh
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Jalankan dengan sudo: sudo bash $0"
  exit 1
fi

HERE="$(cd "$(dirname "$0")" && pwd)"
NGINX="/www/server/nginx/sbin/nginx"
VHOST="/www/server/panel/vhost/nginx/cardiomegaly.idosiregar.my.id.conf"

mkdir -p /www/wwwlogs
cp "$HERE/cardiomegaly.idosiregar.my.id.conf" "$VHOST"

if ! "$NGINX" -t; then
  rm -f "$VHOST"
  echo "!! Tes konfigurasi nginx gagal, perubahan dibatalkan."
  exit 1
fi

"$NGINX" -s reload
echo "Nginx reloaded for cardiomegaly.idosiregar.my.id"
curl -sI -H "Host: cardiomegaly.idosiregar.my.id" http://127.0.0.1:80 | head -n 5
curl -s  -H "Host: cardiomegaly.idosiregar.my.id" http://127.0.0.1:80/records-api/health
echo ""
