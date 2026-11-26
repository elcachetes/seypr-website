// Íconos disponibles para los servicios (se eligen desde el panel).
// Trazos SVG simples, viewBox 0 0 24 24, stroke = currentColor.
export const ICONS: Record<string, { label: string; svg: string }> = {
  frenos: {
    label: 'Frenos',
    svg: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3a9 9 0 0 1 8.5 6"/><path d="M5 18l2-2M19 18l-2-2"/>',
  },
  aceite: {
    label: 'Aceite',
    svg: '<path d="M3 10h9l4-3h3l2 2-5 7H5a2 2 0 0 1-2-2z"/><path d="M7 10V7h4"/><path d="M20 15c0 1.1-.9 2-1 3a1 1 0 0 0 2 0c-.1-1-1-1.9-1-3z"/>',
  },
  aire: {
    label: 'Aire acondicionado',
    svg: '<path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/>',
  },
  suspension: {
    label: 'Suspensión',
    svg: '<path d="M12 2v3M12 19v3"/><path d="M8 5h8M8 19h8"/><path d="m8 7 8 2-8 2 8 2-8 2 8 2"/>',
  },
  afinacion: {
    label: 'Afinación',
    svg: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  },
  enfriamiento: {
    label: 'Enfriamiento',
    svg: '<path d="M10 4v10.5a3.5 3.5 0 1 0 4 0V4a2 2 0 0 0-4 0z"/><path d="M12 9v7"/><path d="M17 5h3M17 9h3"/>',
  },
  diagnostico: {
    label: 'Diagnóstico',
    svg: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M6 11h3l2-3 2 6 2-3h3"/><path d="M8 21h8M12 17v4"/>',
  },
  bateria: {
    label: 'Batería / eléctrico',
    svg: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M7 7V4h3v3M14 7V4h3v3"/><path d="M7 13h4M15 11v4M13 13h4"/>',
  },
  llanta: {
    label: 'Llantas',
    svg: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
  },
  general: {
    label: 'General',
    svg: '<path d="M5 17h14l-1.5-6.5A2 2 0 0 0 15.6 9H8.4a2 2 0 0 0-1.9 1.5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/><path d="M3 17h2M19 17h2"/>',
  },
};

export const iconSvg = (key: string) => (ICONS[key] ?? ICONS.general).svg;
