/**
 * Tes verifikasi signature gateway (tanpa DB). Jalankan: npm run test:payments
 */
import { createHash } from "node:crypto";
import { buildMockNotification, mockProvider } from "../src/features/payments/providers/mock";
import { midtransProvider } from "../src/features/payments/providers/midtrans";

let failed = 0;
async function check(name: string, fn: () => Promise<boolean>) {
  let ok = false;
  try { ok = await fn(); } catch { ok = false; }
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failed++;
}
const rejects = async (p: Promise<unknown>) => p.then(() => false, () => true);

(async () => {
  const { raw, signature } = buildMockNotification("EV-TEST-1", "paid");
  const h = (sig: string) => new Headers({ "x-mock-signature": sig });

  await check("mock: signature valid diterima", async () => (await mockProvider.verifyNotification(raw, h(signature))).status === "paid");
  await check("mock: body diubah (status->paid order lain) ditolak", () =>
    rejects(mockProvider.verifyNotification(raw.replace("EV-TEST-1", "EV-TEST-2"), h(signature))));
  await check("mock: signature palsu ditolak", () => rejects(mockProvider.verifyNotification(raw, h("ab".repeat(32)))));
  await check("mock: tanpa signature ditolak", () => rejects(mockProvider.verifyNotification(raw, new Headers())));

  const base = { order_id: "EV-TEST-1", status_code: "200", gross_amount: "60000.00", transaction_status: "settlement", transaction_id: "trx-1" };
  const sig = createHash("sha512").update(base.order_id + base.status_code + base.gross_amount + process.env.MIDTRANS_SERVER_KEY).digest("hex");
  await check("midtrans: signature valid -> paid", async () => (await midtransProvider.verifyNotification({ ...base, signature_key: sig }, new Headers())).status === "paid");
  await check("midtrans: gross_amount dimanipulasi ditolak", () =>
    rejects(midtransProvider.verifyNotification({ ...base, gross_amount: "1.00", signature_key: sig }, new Headers())));
  await check("midtrans: capture+challenge -> pending (bukan paid)", async () => {
    const b = { ...base, transaction_status: "capture", fraud_status: "challenge" };
    return (await midtransProvider.verifyNotification({ ...b, signature_key: sig }, new Headers())).status === "pending";
  });

  process.exit(failed ? 1 : 0);
})();
