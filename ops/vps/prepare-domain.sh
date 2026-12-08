#!/usr/bin/env bash
# Add an HTTP vhost; no DNS, certificate request, or existing vhost is overwritten.
set -euo pipefail
if [ "$(id -un)" != ubuntu ]; then
  echo 'Jalankan sebagai user ubuntu di VPS.' >&2
  exit 1
fi
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
available=/etc/nginx/sites-available/ignidi.com
enabled=/etc/nginx/sites-enabled/ignidi.com
if sudo test -e "$available" || sudo test -L "$available"; then
  echo 'Konfigurasi ignidi.com sudah ada; tidak ditimpa (mungkin sudah berisi HTTPS).'
  sudo nginx -t
  exit 0
fi
if sudo test -e "$enabled" || sudo test -L "$enabled"; then
  echo 'Symlink domain sudah ada tanpa file expected; periksa sebelum meneruskan.' >&2
  exit 1
fi
sudo nginx -t
if sudo nginx -T 2>/dev/null \
    | grep -E '^[[:space:]]*server_name[[:space:]]+([^;]*[[:space:]])?(ignidi\.com|www\.ignidi\.com)([[:space:];]|$)' >/dev/null; then
  echo 'Domain sudah disebut pada virtual host lain. Periksa konfigurasi sebelum menambahkan.' >&2
  exit 1
fi
curl --fail --silent --show-error --max-time 5 http://127.0.0.1:3000/ -o /dev/null
sudo install -m 644 "$script_dir/ignidi.com.nginx.conf" "$available"
sudo ln -s "$available" "$enabled"
if ! sudo nginx -t; then
  sudo rm -f -- "$enabled" "$available"
  echo 'Konfigurasi baru dibatalkan; Nginx belum di-reload.' >&2
  exit 1
fi
sudo systemctl reload nginx
for host in ignidi.com www.ignidi.com; do
  echo "Memeriksa HTTP virtual host: $host"
  curl --fail --silent --show-error --max-time 8 -H "Host: $host" http://127.0.0.1/ \
    | python3 -c 'import re,sys; s=sys.stdin.read(); t=re.search(r"<title>(.*?)</title>",s); assert t and "Ignidi Labs" in t.group(1), "Respons bukan website Ignidi"; print(t.group(1))'
done
echo 'HTTP domain siap di VPS. Arahkan DNS ke 43.157.207.203 sebelum memasang HTTPS.'
