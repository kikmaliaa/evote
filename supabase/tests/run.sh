#!/usr/bin/env bash
# Uji migration + seed + aturan bisnis di Postgres lokal (tanpa Supabase).
# Pakai: bash supabase/tests/run.sh   (butuh Postgres 15+ dan akses user `postgres`)
set -e
cd "$(dirname "$0")"
ROOT=$(cd ../.. && pwd)
su postgres -c "dropdb --if-exists evtest; createdb evtest" 2>/dev/null
P="su postgres -c 'psql -q -v ON_ERROR_STOP=1 -d evtest'"
eval $P < supabase-stub.sql
for f in "$ROOT"/supabase/migrations/*.sql; do eval $P < "$f"; done
eval $P < "$ROOT/supabase/seed.sql"
echo "== migration + seed OK =="
OUT=$(bash rules.test.sh); echo "$OUT"
echo "$OUT" | grep -q FAIL && { echo "ADA TES GAGAL"; exit 1; } || echo "== semua tes lolos =="
