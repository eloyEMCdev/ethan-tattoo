# Ethan Tattoo

Base estática Astro, en español y diseñada primero para móvil. No incluye imágenes de tatuajes inventadas ni carga recursos externos; WhatsApp e Instagram solo se abren al pulsar sus enlaces.

## Desarrollo

Requiere Node compatible con la versión de Astro fijada en el lockfile. Ejecuta `npm ci`, `npm run dev`, y para comprobar la salida `npm run build && npm test`. La salida estática se genera en `dist/`.

## Seguridad y publicación

`public/_headers` contiene cabeceras para hosts estáticos compatibles con el formato de Netlify; otros hosts deben configurar equivalentes en su propia plataforma. Confirma su aplicación en las respuestas HTTP antes de publicar. No hay despliegue automático. El CSP impide frames y conexiones de terceros; cualquier futura integración requiere revisar CSP y consentimiento.

El último audit comunicado identificó 5 paquetes afectados (3 moderados y 2 altos) en la cadena Astro → svgo → css-select/css-what/domutils. Procesa únicamente recursos revisados dentro del repositorio; no proceses SVG o CSS remotos arbitrarios. No se ha forzado una degradación de dependencias. Revisa los avisos antes del lanzamiento.

## Próximas fases

La dirección exacta del estudio debe confirmarse antes de publicar un mapa. El mapa y las integraciones externas futuras deberán bloquearse hasta recibir consentimiento cuando corresponda; una integración Instagram debe usar API profesional en servidor o caché programada, sin exponer credenciales. Portfolio auténtico, páginas legales y gestión de consentimiento quedan para fases posteriores.
