import type { APIRoute } from 'astro';
import { updateContent, saveUpload, removeUpload, hasFile, text, newId, move } from '../../../lib/store';
import { back } from './_back';

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const action = text(form, 'action');
  const id = text(form, 'id');

  try {
    if (action === 'create') {
      // Permite subir varias fotos a la vez
      const files = form.getAll('images').filter(hasFile);
      if (!files.length) throw new Error('Selecciona al menos una foto.');
      const caption = text(form, 'caption', 120);
      const urls: string[] = [];
      for (const f of files.slice(0, 10)) urls.push(await saveUpload(f));
      await updateContent((c) => {
        c.gallery.unshift(...urls.map((image) => ({ id: newId('foto'), image, caption })));
      });
      return back(redirect, 'galeria', urls.length > 1 ? `${urls.length} fotos agregadas.` : 'Foto agregada.');
    }

    if (action === 'hero') {
      const file = form.get('image');
      if (!hasFile(file)) throw new Error('Selecciona una foto.');
      const image = await saveUpload(file);
      let old: string | undefined;
      await updateContent((c) => {
        old = c.hero;
        c.hero = image;
      });
      await removeUpload(old);
      return back(redirect, 'galeria', 'Foto principal actualizada.');
    }

    if (action === 'update') {
      await updateContent((c) => {
        const p = c.gallery.find((x) => x.id === id);
        if (!p) throw new Error('No se encontró la foto.');
        p.caption = text(form, 'caption', 120);
      });
      return back(redirect, 'galeria', 'Descripción guardada.');
    }

    if (action === 'delete') {
      let old: string | undefined;
      await updateContent((c) => {
        old = c.gallery.find((x) => x.id === id)?.image;
        c.gallery = c.gallery.filter((x) => x.id !== id);
      });
      await removeUpload(old);
      return back(redirect, 'galeria', 'Foto eliminada.');
    }

    if (action === 'up' || action === 'down') {
      await updateContent((c) => move(c.gallery, id, action === 'up' ? -1 : 1));
      return back(redirect, 'galeria');
    }

    throw new Error('Acción no válida.');
  } catch (e: any) {
    return back(redirect, 'galeria', e?.message ?? 'Ocurrió un error.', true);
  }
};
