#!/usr/bin/env bash
# Apply the approved four editorial skills and bind them to the existing daily job.
set -euo pipefail
if [ "$(id -un)" != 'ignidi-hermes' ]; then
  echo 'Jalankan sebagai ignidi-hermes di VPS, bukan root/Rama.' >&2
  exit 1
fi
studio_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$studio_dir"
# The review installer runs the full tests and updates only this user's gateway/plugin.
bash install_review.sh
python3 content_skills.py install
python3 content_skills.py check --require
python3 setup_daily.py --time 21:00 --lead-hours 12
hermes skills list --source hub --enabled-only
hermes cron list
hermes cron status
echo 'Periksa empat skill ignidi, satu job aktif pukul 21.00 WIB, dan heartbeat scheduler.'
echo 'Tidak ada preview baru yang dikirim oleh pemasang. Publikasi tetap manual dari HP.'
