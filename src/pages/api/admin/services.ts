import type { APIRoute } from 'astro';
import { updateContent, text, newId, move } from '../../../lib/store';
import { ICONS } from '../../../lib/icons';
import { back } from './_back';

const icon = (v: string) => (v in ICONS ? v : 'general');

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const action = text(form, 'action');
  const id = text(form, 'id');

  try {
    if (action === 'create') {
      const name = text(form, 'name', 60);
      if (!name) throw new Error('El servicio necesita un nombre.');
      await updateContent((c) => {
        c.services.push({ id: newId('serv'), name, description: text(form, 'description', 240), icon: icon(text(form, 'icon')) });
      });
      return back(redirect, 'servicios', 'Servicio agregado.');
    }

    if (action === 'update') {
      await updateContent((c) => {
        const s = c.services.find((x) => x.id === id);
        if (!s) throw new Error('No se encontró el servicio.');
        s.name = text(form, 'name', 60) || s.name;
        s.description = text(form, 'description', 240);
        s.icon = icon(text(form, 'icon'));
      });
      return back(redirect, 'servicios', 'Servicio guardado.');
    }

    if (action === 'delete') {
      await updateContent((c) => {
        c.services = c.services.filter((x) => x.id !== id);
      });
      return back(redirect, 'servicios', 'Servicio eliminado.');
    }

    if (action === 'up' || action === 'down') {
      await updateContent((c) => move(c.services, id, action === 'up' ? -1 : 1));
      return back(redirect, 'servicios');
    }

    throw new Error('Acción no válida.');
  } catch (e: any) {
    return back(redirect, 'servicios', e?.message ?? 'Ocurrió un error.', true);
  }
};
