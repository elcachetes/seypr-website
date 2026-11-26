// Datos fijos del negocio. Edita aquí si cambia algo.
export const SITE = {
  name: 'SeyPr Automotriz',
  years: '20',
  phoneDisplay: '656 528 1709',
  phoneTel: '+526565281709',
  // Formato internacional para wa.me (52 = México)
  whatsapp: '526565281709',
  email: 'seyprautomotriz@gmail.com',
  facebook: 'https://www.facebook.com/profile.php?id=100063671858738',
  address: {
    street: 'Av. Ejército Nacional 11155',
    city: 'Ciudad Juárez, Chih.',
    zip: '32543',
    full: 'Av. Ejército Nacional 11155, Ciudad Juárez, Chih., México, 32543',
  },
};

const q = encodeURIComponent(SITE.address.full);
export const MAP_EMBED = `https://www.google.com/maps?q=${q}&output=embed`;
export const MAP_DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
export const MAP_OPEN = `https://www.google.com/maps/search/?api=1&query=${q}`;

export const waLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
