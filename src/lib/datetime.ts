/** Konversi antara ISO (UTC) dan nilai <input type="datetime-local"> dalam zona WIB (UTC+7, tanpa DST). */
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export function isoToWibInput(iso: string) {
  return new Date(new Date(iso).getTime() + WIB_OFFSET_MS).toISOString().slice(0, 16);
}

export function wibInputToIso(value: string) {
  return new Date(`${value}:00+07:00`).toISOString();
}
