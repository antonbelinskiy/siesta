import fs from "node:fs";
import path from "node:path";

/*
 * Завантаження фото для сайту. Bash-доступ до мережі (curl, wget) агенту закритий,
 * тож картинки він бере лише через цей інструмент: тільки з фотостоків з вільною
 * ліцензією, тільки картинки, тільки в public/images/.
 */

/** фотостоки з ліцензією, що дозволяє використання на сайті */
export const IMAGE_HOSTS = ["images.unsplash.com", "images.pexels.com", "upload.wikimedia.org"];
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const IMAGE_DIR = "public/images/";
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export type ImageRequest = { ok: true; url: URL; dest: string } | { ok: false; reason: string };

/** перевірити адресу й шлях, куди зберегти; повертає нормалізовану адресу та шлях відносно репозиторію */
export function checkImageRequest(rawUrl: string, rawDest: string, workspace: string): ImageRequest {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { ok: false, reason: `Це не адреса: ${rawUrl}` };
  }
  if (url.protocol !== "https:") return { ok: false, reason: "Лише https-адреси." };
  if (!IMAGE_HOSTS.includes(url.hostname))
    return { ok: false, reason: `Фото можна брати лише з ${IMAGE_HOSTS.join(", ")}. Адреса ${url.hostname} не підходить.` };

  const abs = path.resolve(workspace, rawDest);
  const rel = path.relative(workspace, abs).split(path.sep).join("/");
  if (rel.startsWith("..") || path.isAbsolute(rel) || !rel.startsWith(IMAGE_DIR))
    return { ok: false, reason: `Зберігати фото можна лише в ${IMAGE_DIR}, а не в ${rawDest}.` };
  if (!EXTENSIONS.includes(path.extname(rel).toLowerCase()))
    return { ok: false, reason: `Розширення файлу має бути ${EXTENSIONS.join(", ")}.` };

  // Unsplash віддає оригінал на 5–10 тисяч пікселів; на сайті фото 2400px по довшій стороні.
  if (url.hostname === "images.unsplash.com") {
    if (!url.searchParams.has("w")) url.searchParams.set("w", "2400");
    if (!url.searchParams.has("q")) url.searchParams.set("q", "80");
    if (!url.searchParams.has("fm") && /\.jpe?g$/i.test(rel)) url.searchParams.set("fm", "jpg");
  }
  return { ok: true, url, dest: rel };
}

/** ширина й висота з заголовка JPEG, PNG або WebP; null, якщо це не картинка */
export function imageSize(buf: Buffer): { type: "jpeg" | "png" | "webp"; width: number; height: number } | null {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47)
    return { type: "png", width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { type: "webp", width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { type: "webp", width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { type: "webp", width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    return null;
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) return null;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      // SOF0–SOF15, крім DHT (C4), JPG (C8) і DAC (CC), містять розмір кадру
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { type: "jpeg", height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      i += 2 + len;
    }
  }
  return null;
}

/** завантажити фото за перевіреною адресою; кидає помилку з поясненням для агента */
export async function downloadImage(rawUrl: string, rawDest: string, workspace: string) {
  const req = checkImageRequest(rawUrl, rawDest, workspace);
  if (!req.ok) throw new Error(req.reason);
  const res = await fetch(req.url, { redirect: "follow", signal: AbortSignal.timeout(60_000) });
  // переадресація теж має лишатися на фотостоці
  const finalHost = new URL(res.url).hostname;
  if (!IMAGE_HOSTS.includes(finalHost)) throw new Error(`Адреса переадресувала на ${finalHost}, звідти не завантажую.`);
  if (!res.ok) throw new Error(`Фотосток відповів ${res.status}.`);
  if (!(res.headers.get("content-type") ?? "").startsWith("image/")) throw new Error("За цією адресою не картинка.");
  if (Number(res.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) throw new Error("Картинка більша за 15 МБ.");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_IMAGE_BYTES) throw new Error("Картинка більша за 15 МБ.");
  const size = imageSize(buf);
  if (!size) throw new Error("Файл не схожий на JPEG, PNG чи WebP.");
  const abs = path.join(workspace, req.dest);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, buf);
  return { path: req.dest, bytes: buf.length, ...size };
}
