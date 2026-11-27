# SeyPr Automotriz — Sitio web

Sitio en **Astro** (modo servidor con Node) para SeyPr Automotriz, con panel de administración en `/admin`.

## Qué incluye

| Sección | Detalle |
|---|---|
| Inicio | Foto principal (editable), +20 años, accesos a cotizar y citas |
| Servicios | Lista editable desde el panel (también alimenta el formulario de citas) |
| Promociones | Tarjetas con imagen, precio y botón “La quiero” que abre WhatsApp |
| Nuestro taller | Galería editable con visor de fotos |
| ¿Sabías que…? | 27 datos históricos, curiosidades y tips que rotan solos (el primero cambia cada día) |
| Cotización | Nombre, teléfono, vehículo, marca, modelo, año y descripción de la falla |
| Citas | Servicio, fecha, hora y comentarios |
| Ubicación | Mapa de Google, botón **Cómo llegar** (abre la ruta desde donde esté el cliente) |

### Cómo se envían los formularios

Al enviar, se abre **WhatsApp** con la solicitud ya escrita para el 656 528 1709 y, al mismo tiempo, se manda **copia por correo** a `seyprautomotriz@gmail.com` mediante [FormSubmit](https://formsubmit.co) (gratis, sin servidor de correo).

> **Importante — activar el correo:** la primera vez que alguien envíe un formulario, FormSubmit mandará un correo de confirmación a `seyprautomotriz@gmail.com`. Hay que abrirlo y dar clic en **Activate Form**. Desde ese momento llegan todas las copias. Revisa también la carpeta de Spam.

## Panel de administración (`/admin`)

Entra con la contraseña definida en `ADMIN_PASSWORD`. Desde ahí se puede:

- **Promociones:** agregar (con imagen), editar título/precio/descripción, cambiar imagen, ocultar sin borrar, reordenar y eliminar.
- **Fotos:** cambiar la foto principal, subir hasta 10 fotos a la vez a la galería, editar descripciones, reordenar y eliminar.
- **Servicios:** agregar, editar (nombre, descripción, ícono), reordenar y eliminar.

Las fotos se reducen en el navegador a 1920 px antes de subirse (una foto de celular de 4 MB queda en ~400 KB), así el sitio carga rápido.
Los cambios se ven al instante en el sitio.

Seguridad: sesión firmada (cookie `HttpOnly`, `SameSite=Strict`, 8 h), bloqueo de 15 min tras 5 contraseñas incorrectas, protección contra envíos desde otros sitios y validación real del tipo de imagen (JPG/PNG/WEBP, máx. 8 MB).

## Dónde se guardan los datos

Todo lo editable vive en la carpeta `DATA_DIR` (en Docker: el volumen `/data`):

```
data/
├── content.json   ← promociones, servicios, galería y foto principal
└── uploads/       ← fotos subidas desde el panel
```

Si `content.json` no existe, el sitio arranca con el contenido inicial de `src/data/seed.json`. **Respalda esa carpeta** para no perder promociones ni fotos.

## Producción en VPS con Coolify (Ubuntu 22.04)

1. En Coolify: **+ New → Application → Public/Private Repository** y elige este repo, rama `main`.
2. **Build Pack: Docker Compose** (usa `docker-compose.yml`; el volumen de datos queda creado solo).
3. En **Environment Variables** define:

   | Variable | Valor |
   |---|---|
   | `SITE_DOMAIN` | Tu dominio sin `https://`, ej. `seyprautomotriz.com` |
   | `ADMIN_PASSWORD` | Contraseña del panel `/admin` |
   | `SESSION_SECRET` | Cadena larga aleatoria: `openssl rand -hex 32` |

4. En el servicio `seypr`, pon el dominio como **`https://seyprautomotriz.com:4321`** (el `:4321` le dice a Coolify a qué puerto interno mandar el tráfico; el sitio queda en el 443 normal con HTTPS de Let's Encrypt). Si quieres también `www`, agrégalo separado por coma.
5. En tu DNS, crea registros **A** para `@` y `www` apuntando a la IP del VPS.
6. **Deploy.**

Notas importantes:

- `SITE_DOMAIN` se usa **al compilar**: si cambias de dominio, cámbialo y vuelve a desplegar. Sin él, detrás del proxy el sitio no ve la IP real de los visitantes y el bloqueo por contraseñas incorrectas afectaría a todos.
- El volumen `seypr-data` (montado en `/data`) guarda promociones, servicios y fotos; sobrevive a los redeploys. Respáldalo desde **Persistent Storage / Backups** en Coolify o con el comando de abajo.
- Para subir fotos grandes no hay que configurar nada en Traefik (no limita el tamaño por defecto).

Respaldo manual del volumen (en el VPS; usa `docker volume ls | grep seypr` para ver el nombre exacto que le puso Coolify):

```bash
docker run --rm -v NOMBRE_DEL_VOLUMEN:/data -v "$PWD":/backup alpine tar czf /backup/seypr-data.tgz -C /data .
```

### Probar la imagen en local

```bash
docker build --build-arg SITE_DOMAIN=localhost -t seypr .
docker run --rm -p 4321:4321 -e ADMIN_PASSWORD=prueba -e SESSION_SECRET=$(openssl rand -hex 32) -v seypr-data:/data seypr
```

## Desarrollo local

Requiere Node 22+.

```bash
npm install
cp .env.example .env    # y llena ADMIN_PASSWORD y SESSION_SECRET
npm run dev             # http://localhost:4321  y  http://localhost:4321/admin
```

Producción sin Docker: `npm run build` y luego `npm start` (lee el archivo `.env`).

## Dónde cambiar cosas fijas

- Teléfono, correo, dirección y Facebook: `src/lib/site.ts`
- Datos automotrices que rotan: `src/data/facts.ts`
- Horarios del formulario de citas: `horas` en `src/components/Forms.astro`
- Colores y tipografía: `src/styles/global.css`
