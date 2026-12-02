#!/usr/bin/env bash
# Dipanggil oleh run.sh
U=a0000000-0000-4000-8000-000000000002; A=a0000000-0000-4000-8000-000000000001
EV=e0000000-0000-4000-8000-000000000001
as() { # as <role> <uid> <sql>
  su postgres -c "psql -d evtest -tA -v ON_ERROR_STOP=1" <<SQL 2>&1 | grep -v '^SET$\|^BEGIN$\|^COMMIT$' | tr '\n' ' '
begin; set local role $1; select set_config('request.jwt.claims', '{"sub":"$2","role":"$1"}', true) \gset
$3
commit;
SQL
}
check() { if echo "$2" | grep -q "$3"; then echo "PASS  $1"; else echo "FAIL  $1 => $2"; fi; }

CAND=$(su postgres -c "psql -d evtest -tA -c \"select id from candidates where slug='alya-putri'\"")
REG=b0000000-0000-4000-8000-000000000001; P10=b0000000-0000-4000-8000-000000000012

check "user tidak bisa tambah saldo sendiri (update)" "$(as authenticated $U "update vote_wallets set balance=9999 returning balance;")" "UPDATE 0\|permission denied"
check "user tidak bisa insert wallet"                 "$(as authenticated $U "insert into vote_wallets values ('$U','$EV',999);")" "row-level security\|permission denied"
check "user tidak bisa panggil mark_order_paid"       "$(as authenticated $U "select mark_order_paid('c0000000-0000-4000-8000-000000000001');")" "permission denied"
check "user tidak bisa naikkan role"                  "$(as authenticated $U "update profiles set role='admin' where id='$U';")" "Tidak diizinkan"
check "anon tidak bisa lihat wallet orang"            "$(as anon '' "select count(*) from vote_wallets;")" "^0 *$\|permission denied"
check "anon bisa lihat kandidat (publik)"             "$(as anon '' "select count(*) from candidates;")" "^6 *$"
check "admin tidak bisa inject vote_count"            "$(as authenticated $A "update candidates set vote_count=1000000 where id='$CAND' returning vote_count;")" "^0 "
check "user tidak bisa CRUD produk"                   "$(as authenticated $U "update products set price=1 returning id;")" "UPDATE 0\|permission denied"

# Harga dari DB, field 'price' dari client diabaikan
OUT=$(as authenticated $U "select id||'|'||total||'|'||total_votes from create_order('$EV', '[{\"product_id\":\"$P10\",\"qty\":3,\"price\":1}]'::jsonb);")
check "create_order pakai harga DB (3x15000=45000, 30 vote)" "$OUT" "|45000|30"
OID=$(echo $OUT | cut -d'|' -f1)
check "qty tidak valid ditolak" "$(as authenticated $U "select create_order('$EV','[{\"product_id\":\"$P10\",\"qty\":0}]');")" "tidak valid"

# Webhook idempotent
check "mark_order_paid pertama -> true"  "$(as service_role '' "select mark_order_paid('$OID','TRX-1');")" "^t"
check "mark_order_paid kedua -> false"   "$(as service_role '' "select mark_order_paid('$OID','TRX-1');")" "^f"
check "saldo = 25 + 30 = 55 (sekali kredit)" "$(as authenticated $U "select balance from vote_wallets;")" "^55 *$"
check "order paid tidak bisa di-fail-kan" "$(as service_role '' "select mark_order_failed('$OID'); select status from orders where id='$OID';")" "paid"

# Vote
check "vote 0 ditolak"            "$(as authenticated $U "select * from cast_vote('$CAND',0);")" "lebih dari 0"
check "vote > saldo ditolak"      "$(as authenticated $U "select * from cast_vote('$CAND',56);")" "tidak cukup"
check "vote tanpa saldo ditolak"  "$(as authenticated $A "select * from cast_vote('$CAND',1);")" "tidak cukup"
check "vote 5 sukses -> saldo 50, skor 5" "$(as authenticated $U "select new_balance||'/'||candidate_vote_count from cast_vote('$CAND',5);")" "^50/5"

# Race condition: 20 request paralel @5 vote dengan saldo 50 -> tepat 10 sukses
for i in $(seq 1 20); do (as authenticated $U "select new_balance from cast_vote('$CAND',5);" > race_$i.out) & done; wait
OKS=$(grep -L ERROR race_*.out | wc -l); rm -f race_*.out
check "race: 20 paralel, tepat 10 sukses (dapat $OKS)" "$OKS" "^10$"
check "saldo akhir 0, skor 55, sum(votes)=skor" "$(su postgres -c "psql -d evtest -tA -c \"select (select balance from vote_wallets where user_id='$U')||'/'||(select vote_count from candidates where id='$CAND')||'/'||(select sum(amount) from votes)\"")" "^0/55/55$"
check "ledger konsisten (sum delta = saldo)" "$(su postgres -c "psql -d evtest -tA -c \"select sum(delta) from wallet_ledger where user_id='$U'\"")" "^0$"

# Siklus pesanan: batal & kedaluwarsa
O2=$(as authenticated $U "select id from create_order('$EV','[{\"product_id\":\"$P10\",\"qty\":1}]'::jsonb);" | tr -d ' ')
check "admin tidak bisa batalkan order milik user lain" "$(as authenticated $A "select cancel_my_order('$O2');")" "tidak bisa dibatalkan"
check "user batalkan order pending sendiri -> cancelled" "$(as authenticated $U "select status from cancel_my_order('$O2');")" "cancelled"
check "order lunas tidak bisa dibatalkan" "$(as authenticated $U "select cancel_my_order('$OID');")" "tidak bisa dibatalkan"
check "order dibatalkan tidak bisa dibayar" "$(as service_role '' "select mark_order_paid('$O2');")" "tidak bisa dibayar"
O3=$(as authenticated $U "select id from create_order('$EV','[{\"product_id\":\"$P10\",\"qty\":1}]'::jsonb);" | tr -d ' ')
su postgres -c "psql -d evtest -qc \"update orders set created_at = now() - interval '61 minutes' where id = '$O3'\""
check "order lewat 60 menit tidak bisa dibayar" "$(as service_role '' "select mark_order_paid('$O3');")" "Batas waktu"
check "anon tidak bisa panggil expire_stale_orders" "$(as anon '' "select expire_stale_orders();")" "permission denied"
check "expire_stale_orders -> order basi jadi expired" "$(as authenticated $U "select expire_stale_orders(); select status from orders where id='$O3';")" "expired"
check "saldo tidak berubah oleh order batal/kedaluwarsa" "$(as authenticated $U "select balance from vote_wallets;")" "^0 *$"

# Deadline
su postgres -c "psql -d evtest -qc \"update events set end_at = now() - interval '1 minute', start_at = now() - interval '2 day'\""
check "vote setelah deadline ditolak"     "$(as authenticated $U "select * from cast_vote('$CAND',1);")" "ditutup"
check "beli setelah deadline ditolak"     "$(as authenticated $U "select create_order('$EV','[{\"product_id\":\"$REG\",\"qty\":1}]');")" "ditutup"
check "stats admin: hanya admin"          "$(as authenticated $U "select * from admin_event_stats('$EV');")" "Khusus admin"
check "stats admin: revenue 125000"       "$(as authenticated $A "select revenue from admin_event_stats('$EV');")" "^125000"
