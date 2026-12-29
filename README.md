# Portafolio de Liliana Herrera

Sitio estático en español e inglés, publicado en GitHub Pages: https://llherrerap.github.io/portafolio/

## Editar

- `src/index.html`: el contenido. Cada texto está en los dos idiomas, juntos: `[[español|inglés]]`.
- `src/assets/style.css`: el diseño.
- `src/assets/main.js`: el menú móvil y la animación de la consola.

```bash
npm run dev
```

Abre http://localhost:3000. El sitio se genera de nuevo cada vez que guardas; recarga la página para ver el cambio.

## Publicar

GitHub Pages sirve la carpeta `docs/` de la rama `v2`. Genera el sitio y sube también `docs/`:

```bash
npm run build
```

No necesita `npm install`: no tiene dependencias, solo Node.js 18 o superior.
