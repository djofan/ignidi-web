#!/usr/bin/env bash
# Build a separate release before restarting only the Ignidi website service.
set -Eeuo pipefail
deploy_stage='Memeriksa checkout'
deploy_step() {
  deploy_stage="$1"
  printf '\n[Ignidi] %s\n' "$deploy_stage"
}
deploy_failed() {
  printf '\nDeploy gagal: %s (baris %s, kode %s).\n' "$deploy_stage" "$1" "$2" >&2
  echo 'Salin pesan error di atas beserta baris ini untuk diperiksa.' >&2
  exit "$2"
}
trap 'deploy_failed "$LINENO" "$?"' ERR
deploy_step 'Memeriksa checkout'
if [ "$(id -un)" != ubuntu ]; then
  echo 'Jalankan dari sesi VPS user ubuntu, bukan ignidi-hermes/Rama/root.' >&2
  exit 1
fi
repo_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)"
if [ "$repo_dir" != /home/ubuntu/ignidi-web ]; then
  echo 'Checkout yang diharapkan: /home/ubuntu/ignidi-web. Periksa path sebelum deploy.' >&2
  exit 1
fi
cd "$repo_dir"
if [ "$(git branch --show-current)" != main ]; then
  echo 'Pembaruan hanya dari branch main; branch sekarang tidak diubah otomatis.' >&2
  exit 1
fi
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo 'Deploy dihentikan: ada perubahan lokal pada file tracked. Tidak ditimpa otomatis.' >&2
  git status --short
  exit 1
fi
deploy_step 'Mengambil commit terbaru dari GitHub'
git pull --ff-only origin main
deploy_step 'Memeriksa layanan website dan menyiapkan build'
service=ignidi-labs.service
if [ "$(systemctl show "$service" -p User --value)" != ubuntu ]; then
  echo 'User layanan website bukan ubuntu atau layanan belum ada. Periksa konfigurasi dulu.' >&2
  exit 1
fi
node_bin="$(command -v node)"
deploy_dir="$repo_dir/.deploy"
for folder in "$deploy_dir" "$deploy_dir/releases"; do
  if [ -L "$folder" ]; then
    echo 'Folder deployment tidak boleh symlink.' >&2
    exit 1
  fi
done
mkdir -p "$deploy_dir/releases" "$deploy_dir/backups"
exec 9>"$deploy_dir/update.lock"
flock -n 9 || { echo 'Pembaruan website lain sedang berjalan.' >&2; exit 1; }
stamp="$(date -u +%Y%m%dT%H%M%SZ)-$$"
commit="$(git rev-parse HEAD)"
build_dir="$(mktemp -d "$deploy_dir/build.XXXXXXXX")"
release_dir="$deploy_dir/releases/$stamp"
cleanup_build() {
  case "$build_dir" in
    "$deploy_dir"/build.*) [ ! -L "$build_dir" ] && rm -rf -- "$build_dir" ;;
    *) echo 'Path build tidak dikenali; tidak dibersihkan otomatis.' >&2 ;;
  esac
}
trap cleanup_build EXIT
git archive HEAD | tar -x -C "$build_dir"
# Limit this temporary build; do not edit limits or services belonging to other users.
deploy_step 'Memasang dependency dan membangun release terpisah'
sudo systemd-run --unit="ignidi-web-build-$stamp" --wait --collect --pipe \
  --uid=ubuntu --gid=ubuntu --working-directory="$build_dir" \
  --property=MemoryHigh=1536M --property=MemoryMax=2G --property=CPUQuota=150% \
  --setenv="PATH=$(dirname "$node_bin"):/usr/local/bin:/usr/bin:/bin" \
  --setenv=HOME=/home/ubuntu \
  --setenv=NEXT_TELEMETRY_DISABLED=1 --setenv=NODE_OPTIONS=--max-old-space-size=1536 \
  /bin/bash -c 'set -e; npm ci --no-audit --no-fund; npm run build'
deploy_step 'Menyiapkan paket standalone'
if [ ! -f "$build_dir/.next/standalone/server.js" ]; then
  echo 'Deploy dihentikan: .next/standalone/server.js tidak ditemukan pada root paket.' >&2
  echo 'Periksa outputFileTracingRoot dan turbopack.root pada konfigurasi build.' >&2
  exit 1
fi
mkdir "$release_dir"
cp -a "$build_dir/.next/standalone/." "$release_dir/"
cp -a "$build_dir/public" "$release_dir/public"
mkdir -p "$release_dir/.next"
cp -a "$build_dir/.next/static" "$release_dir/.next/static"
printf '%s\n' "$commit" > "$release_dir/BUILD_COMMIT"
current="$deploy_dir/current"
if [ -e "$current" ] && [ ! -L "$current" ]; then
  echo 'Path current sudah ada dan bukan symlink milik deployer. Tidak ditimpa.' >&2
  exit 1
fi
previous="$(readlink "$current" || true)"
dropin_dir=/etc/systemd/system/ignidi-labs.service.d
dropin="$dropin_dir/20-ignidi-release.conf"
backup="$deploy_dir/backups/$stamp.conf"
had_dropin=0
if sudo test -e "$dropin"; then
  if ! sudo grep -q '^# Managed by Ignidi website deployer' "$dropin"; then
    echo 'Drop-in dengan nama sama bukan milik deployer. Tidak ditimpa.' >&2
    exit 1
  fi
  sudo cp -a "$dropin" "$backup"
  had_dropin=1
fi
cat > "$build_dir/release.conf" <<EOF
# Managed by Ignidi website deployer
[Service]
WorkingDirectory=$current
ExecStart=
ExecStart=$node_bin $current/server.js
Environment=NODE_ENV=production
Environment=HOSTNAME=127.0.0.1
Environment=PORT=3000
EOF
rollback() {
  echo 'Versi baru belum sehat. Mengembalikan konfigurasi layanan sebelumnya.' >&2
  if [ -n "$previous" ]; then
    ln -s "$previous" "$deploy_dir/rollback-$stamp"
    mv -Tf "$deploy_dir/rollback-$stamp" "$current"
  else
    rm -f -- "$current"
  fi
  if [ "$had_dropin" = 1 ]; then
    sudo cp -a "$backup" "$dropin"
  else
    sudo rm -f -- "$dropin"
  fi
  sudo systemctl daemon-reload
  sudo systemctl restart "$service"
}
deploy_step 'Mengaktifkan release baru pada ignidi-labs.service'
sudo mkdir -p "$dropin_dir"
ln -s "$release_dir" "$deploy_dir/current-$stamp"
if ! sudo install -m 644 "$build_dir/release.conf" "$dropin"; then
  rm -f -- "$deploy_dir/current-$stamp"
  exit 1
fi
if ! mv -Tf "$deploy_dir/current-$stamp" "$current" \
    || ! sudo systemctl daemon-reload || ! sudo systemctl restart "$service"; then
  rollback
  exit 1
fi
deploy_step 'Memeriksa HTTP dan canonical domain utama'
healthy=0
for attempt in $(seq 1 25); do
  if curl --fail --silent --show-error --max-time 4 http://127.0.0.1:3000/ \
      -o "$build_dir/home.html" 2>/dev/null \
      && grep -q 'rel="canonical" href="https://ignidi.com' "$build_dir/home.html"; then
    healthy=1
    break
  fi
  sleep 1
done
if [ "$healthy" != 1 ]; then
  rollback
  exit 1
fi
curl --fail --silent --show-error --max-time 8 http://127.0.0.1:3000/robots.txt
printf '\nWebsite aktif pada commit %s\nRelease: %s\n' "$commit" "$release_dir"
systemctl --no-pager --full --lines=4 status "$service"
echo 'DEPLOY BERHASIL: build website baru aktif. Panduan domain: ops/vps/README.md.'
