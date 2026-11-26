import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '../../lib/store';

const TYPES: Record<string, string> = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

// Sirve las fotos que se suben desde el panel.
export const GET: APIRoute = async ({ params }) => {
  const name = path.basename(String(params.file ?? ''));
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type || !/^[\w-]+\.\w+$/.test(name)) return new Response('No encontrado', { status: 404 });
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(data, {
      headers: {
        'Content-Type': type,
        // El nombre es único por subida, así que se puede guardar en caché mucho tiempo.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('No encontrado', { status: 404 });
  }
};
