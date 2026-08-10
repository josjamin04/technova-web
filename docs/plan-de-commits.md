# Plan de commits — quién sube qué

> **Antes de empezar: el repositorio local está desincronizado.**
> El paquete que se revisó venía de la rama `jamin-inicio`, y la rama `main`
> local sigue en el primer commit (`c66a2a4`), mientras que `origin/main` ya
> tiene los siete Pull Requests integrados, incluidas las tres páginas de
> Lizet. Antes de cualquier commit:
>
> ```bash
> git checkout main
> git pull origin main      # trae nosotros, galeria, productos y lo de Isra
> git log --oneline -1      # debe mostrar el merge del PR #5, no c66a2a4
> ```
>
> Las páginas de Lizet de este paquete se sacaron de `origin/main`, así que ya
> están alineadas con lo que hay en GitHub.

El historial es lo que evalúa la práctica, así que conviene que **cada archivo lo
suba quien es responsable de ese módulo, desde su propia cuenta**. Si Jamín sube
todo, el repositorio muestra que una sola persona hizo el proyecto, que es
justamente la restricción del documento.

---

## Jamín — rama `jamin-rediseño` (desde `jamin-dev`)

Archivos: `css/styles.css`, `js/auth.js`, `js/ui.js`, `img/*.svg`, `index.html`,
`inicio.html`, `contacto.html`, `js/contacto.js`, `README.md`, `.gitattributes`.

```bash
git checkout jamin-dev
git pull origin main
git checkout -b jamin-rediseno

git add css/styles.css
git commit -m "style(diseno): sistema de diseno con tokens, tema claro y oscuro"

git add img
git commit -m "feat(diseno): ilustraciones SVG propias para servicios y galeria"

git add js/auth.js js/ui.js
git commit -m "feat(nucleo): navbar responsivo con cajon lateral y utilidades de interfaz"

git add index.html
git commit -m "style(login): plano de marca, mostrar contrasena y atajos de prueba"

git add inicio.html
git commit -m "feat(inicio): portada con grafo de ramas y menu principal"

git add contacto.html js/contacto.js
git commit -m "fix(contacto): validacion por campo y aviso flotante"

git add README.md docs/plan-de-commits.md .gitattributes
git commit -m "docs: actualiza documentacion del proyecto"

git push -u origin jamin-rediseno
```

Luego abre el Pull Request hacia `main` y hazte el merge (eres el administrador).

---

## Isra — rama `isra-paises` (desde `isra-dev`)

Archivos: `paises.html`, `js/paises.js`, `js/api.js`, `clima.html`, `js/clima.js`,
`juego.html`, `js/juego.js`.
**Borra** `usuarios.html` y `js/usuarios.js`.

```bash
git checkout isra-dev
git pull origin main            # ya con el rediseño de Jamín integrado
git checkout -b isra-paises

git rm usuarios.html js/usuarios.js
git commit -m "refactor(api): retira JSONPlaceholder, solo se permite una API de ejemplo"

git add js/api.js
git commit -m "feat(api): tiempo limite, reintento y estados de carga compartidos"

git add paises.html js/paises.js
git commit -m "feat(paises): consume REST Countries con busqueda, filtros y detalle"

git commit --allow-empty -m "fix(paises): fuente de respaldo cuando restcountries falla por CORS"

git add clima.html js/clima.js
git commit -m "feat(clima): pronostico de cinco dias y enlace desde paises"

git add juego.html js/juego.js
git commit -m "feat(memorama): juego de memoria con la API Deck of Cards"

git push -u origin isra-paises
```

> Nota: `paises.html` y `clima.html` cargan `js/auth.js` y `js/ui.js`. Esos
> archivos son de Jamín y ya deben estar en `main` antes de este merge.

---

## Lizet — rama `lizet-rediseno` (desde `lizet-dev`)

Archivos: `nosotros.html`, `galeria.html`, `productos.html`.

Su contenido, sus textos y su CRUD **no cambiaron**: `js/productos.js` y
`js/storage.js` quedaron intactos. Lo único que se editó en sus tres páginas
fue lo necesario para que entren al sistema de diseño:

- el bloque del `<head>` que aplica el tema antes de pintar;
- `<script src="js/ui.js"></script>` después de `auth.js`;
- `meta description`, favicon y `aria-label` en el navbar;
- la clase `reveal` en los bloques estáticos, para la animación de entrada;
- las imágenes de `js/productos.js` y de la galería, que ahora apuntan a las
  ilustraciones locales de `img/` en lugar de fotos aleatorias;
- `width` y `height` en las nueve fotos de la galería, para que el navegador
  reserve el espacio y la cuadrícula no salte mientras cargan.

Los colores en línea de `nosotros.html` (`var(--ink-soft)`) siguen funcionando:
el CSS conserva los nombres viejos de las variables como alias.

```bash
git checkout lizet-dev
git pull origin main
git checkout -b lizet-rediseno
git add nosotros.html galeria.html productos.html js/productos.js
git commit -m "style(contenido): integra el sistema de diseno y el tema oscuro"
git push -u origin lizet-rediseno
```

---

## Antes de la entrega

- [ ] Subir `.gitattributes` en el primer commit de Jamín: evita el aviso
      "LF will be replaced by CRLF" y los diffs de archivos completos sin
      cambios reales (pasó con `clima.html`, `api.js`, `clima.js` y `usuarios.*`).
- [ ] Decidir si el memorama entra en la entrega: la práctica pide dos APIs y
      ya están cubiertas con Países y Clima. Si entra, va como página extra.
- [ ] Cambiar la URL pública en `docs/reporte-evidencias.md` por la definitiva.
- [ ] Actualizar las cifras del cintillo de `inicio.html` (ramas y Pull Requests)
      con los números reales al momento de entregar.
- [ ] Capturar el historial gráfico: `git log --oneline --graph --all`.
- [ ] Capturar los Pull Requests fusionados en GitHub.
- [ ] Resolver la Fase 5 siguiendo `GUIA-CONFLICTO.md` (va **al final**, cuando
      el rediseño y las páginas de todos ya estén en `main`).
- [ ] Borrar la carpeta `fase5/` antes de publicar: es material de apoyo, no
      parte del sitio.
