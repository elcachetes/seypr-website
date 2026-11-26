import type { APIRoute } from 'astro';
import { updateContent, saveUpload, removeUpload, hasFile, text, newId, move } from '../../../lib/store';
import { back } from './_back';

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const action = text(form, 'action');
  const id = text(form, 'id');

  try {
    if (action === 'create') {
      const file = form.get('image');
      if (!hasFile(file)) throw new Error('Agrega una imagen para la promoción.');
      const title = text(form, 'title', 80);
      if (!title) throw new Error('La promoción necesita un título.');
      const image = await saveUpload(file);
      await updateContent((c) => {
        c.promos.unshift({
          id: newId('promo'),
          title,
          price: text(form, 'price', 40),
          description: text(form, 'description', 300),
          image,
          active: true,
        });
      });
      return back(redirect, 'promos', 'Promoción agregada.');
    }

    if (action === 'update') {
      const file = form.get('image');
      const image = hasFile(file) ? await saveUpload(file) : null;
      let old: string | undefined;
      await updateContent((c) => {
        const p = c.promos.find((x) => x.id === id);
        if (!p) throw new Error('No se encontró la promoción.');
        p.title = text(form, 'title', 80) || p.title;
        p.price = text(form, 'price', 40);
        p.description = text(form, 'description', 300);
        p.active = form.get('active') === 'on';
        if (image) {
          old = p.image;
          p.image = image;
        }
      });
      await removeUpload(old);
      return back(redirect, 'promos', 'Promoción guardada.');
    }

    if (action === 'delete') {
      let old: string | undefined;
      await updateContent((c) => {
        old = c.promos.find((x) => x.id === id)?.image;
        c.promos = c.promos.filter((x) => x.id !== id);
      });
      await removeUpload(old);
      return back(redirect, 'promos', 'Promoción eliminada.');
    }

    if (action === 'up' || action === 'down') {
      await updateContent((c) => move(c.promos, id, action === 'up' ? -1 : 1));
      return back(redirect, 'promos');
    }

    throw new Error('Acción no válida.');
  } catch (e: any) {
    return back(redirect, 'promos', e?.message ?? 'Ocurrió un error.', true);
  }
};
