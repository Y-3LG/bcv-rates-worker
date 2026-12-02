// Última intervención cambiaria publicada por el BCV.
// El endpoint de exportación devuelve una tabla HTML mínima, vía el proxy Vercel.
import { parseVzlaNumber } from "./parse";

export interface Intervencion {
  fecha: string; // "21-07-2026"
  numero: string; // "020-26"
  tasaEurBs: number;
}

const BCV_PROXY_URL = "https://binance-proxy-mocha.vercel.app/api/bcv";
const INTERVENCION_PATH = "/cambiaria/export/intervencion-cambiaria";

export async function fetchLatestIntervencion(): Promise<Intervencion> {
  const url = `${BCV_PROXY_URL}?path=${encodeURIComponent(INTERVENCION_PATH)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Intervencion cambiaria proxy error: ${res.status}`);

  const html = await res.text();
  const rowMatch = html.match(
    /<tr[^>]*>\\s*<td>([^<]+)<\\/td>\\s*<td>([^<]+)<\\/td>\\s*<td>([^<]+)<\\/td>\\s*<\\/tr>/
  );
  if (!rowMatch) {
    throw new Error("Intervencion cambiaria: no se encontró ninguna fila — el sitio pudo haber cambiado su HTML");
  }

  return {
    fecha: rowMatch[1].trim(),
    numero: rowMatch[2].trim(),
    tasaEurBs: parseVzlaNumber(rowMatch[3]),
  };
}
