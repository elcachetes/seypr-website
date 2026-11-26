import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import seed from '../data/seed.json';

export type Promo = {
  id: string;
  title: string;
  price: string;
  description: string;
  image: string;
  active: boolean;
};
export type Photo = { id: string; image: string; caption: string };
export type Service = { id: string; name: string; description: string; icon: string };
export type Content = { hero: string; promos: Promo[]; gallery: Photo[]; services: Service[] };

export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

export async function getContent(): Promise<Content> {
  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf8');
    // Se combina con los valores iniciales por si el archivo es de una versión anterior.
    return { ...structuredClone(seed), ...JSON.parse(raw) } as Content;
  } catch (err: any) {
    if (err?.code === 'ENOENT') return structuredClone(seed) as Content;
    throw err;
  }
}

// Las escrituras se encadenan para que dos guardados simultáneos no se pisen.
let queue: Promise<unknown> = Promise.resolve();

export function updateContent(mutate: (c: Content) => void | Promise<void>): Promise<Content> {
  const run = queue.then(async () => {
    const content = await getContent();
    await mutate(content);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${CONTENT_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(content, null, 2), 'utf8');
    await fs.rename(tmp, CONTENT_FILE); // reemplazo atómico
    return content;
  });
  queue = run.catch(() => {});
  return run;
}

export const newId = (prefix: string) => `${prefix}-${crypto.randomBytes(6).toString('hex')}`;

// ---------- Fotos ----------
const MAX_BYTES = 8 * 1024 * 1024;

function detectType(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

/** Guarda una imagen subida y regresa su URL pública, o lanza un Error con mensaje para el usuario. */
export async function saveUpload(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error('La foto pesa más de 8 MB. Usa una más ligera.');
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectType(buf);
  if (!ext) throw new Error('Formato no válido. Sube una foto JPG, PNG o WEBP.');
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}

/** Borra del disco una foto subida desde el panel (las fotos originales del sitio no se tocan). */
export async function removeUpload(url: string | undefined) {
  if (!url || !url.startsWith('/uploads/')) return;
  const name = path.basename(url);
  await fs.unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
}

export const hasFile = (v: FormDataEntryValue | null): v is File =>
  typeof v === 'object' && v !== null && 'size' in v && v.size > 0;

export const text = (form: FormData, key: string, max = 300) =>
  String(form.get(key) ?? '').trim().slice(0, max);

/** Mueve un elemento arriba (-1) o abajo (+1) dentro de una lista. */
export function move<T extends { id: string }>(list: T[], id: string, dir: number) {
  const i = list.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
}
