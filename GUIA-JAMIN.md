# GUÍA — JAMÍN (Líder / Administrador)
## José Jamín García García

Eres quien **arranca el proyecto**. Tú creas el repositorio, subes la base que
usan Isra y Lizet, y eres el único que hace **merge** a `main`.

---

## 📦 Archivos de este paquete (los que TÚ subes)

```
css/styles.css        ← sistema de diseño base (lo usa todo el equipo)
js/auth.js            ← login, sesión, roles y navbar
js/contacto.js        ← lógica del formulario de contacto
index.html            ← Login
inicio.html           ← Inicio + menú principal
contacto.html         ← Contacto (base para el conflicto de Fase 5)
README.md             ← documentación del proyecto
docs/                 ← plantillas de reporte de evidencias y del conflicto
```

---

## Paso 0 — Configura tu identidad (una vez)
```bash
git config --global user.name "Jose Jamin Garcia Garcia"
git config --global user.email "TU-CORREO-DE-GITHUB@ejemplo.com"
```
> Usa el correo de tu cuenta de GitHub (o el `@users.noreply.github.com` de Settings → Emails).

## Paso 1 — Crea el repositorio (Fase 1)
1. En GitHub: repo nuevo **vacío** llamado `technova-web`.
2. Settings → Collaborators: agrega a **Isra, Lizet y el docente**.
3. En tu compu, dentro de la carpeta con estos archivos:
```bash
git init
git add .
git commit -m "chore: estructura inicial del proyecto y sistema de diseno base"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/technova-web.git
git push -u origin main
```
> Desde aquí **nadie trabaja directo en `main`**. Avisa a Isra y Lizet que ya pueden clonar.

## Paso 2 — Tu rama y tus páginas (Fase 3)
```bash
git checkout -b jamin-dev
git push -u origin jamin-dev
```
Una rama extra por página, con **mínimo 3 commits** cada una. Ejemplo (login):
```bash
git checkout jamin-dev
git checkout -b jamin-login
git add index.html
git commit -m "feat(login): estructura de la pantalla de login"
git commit -am "feat(login): validacion de credenciales de prueba"
git commit -am "style(login): panel de marca y ajustes visuales"
git push -u origin jamin-login
```
Repite con `jamin-inicio` para `inicio.html`. Luego abre el Pull Request y hazte
el merge tú mismo (eres admin).

## Paso 3 — Integra a los demás (Fase 4)
Cuando Isra o Lizet abran un **Pull Request** hacia `main`:
1. Entra al PR, revisa los cambios.
2. **Merge pull request**.
3. Avísales que ya quedó integrado.

## Paso 4 — El conflicto (Fase 5)
Junto con Lizet. Sigue **GUIA-CONFLICTO** (viene aparte). Tú resuelves el
conflicto al final, dejando la versión correcta de `contacto.html`.

## Paso 5 — Publicación
Settings → Pages → rama `main` / carpeta `/root` → Guardar. Copia la URL pública
en `docs/reporte-evidencias.md`.

---

### Reglas
- Nunca `commit` directo en `main` (salvo el push inicial del Paso 1).
- Mensajes descriptivos (`feat:`, `fix:`, `style:`, `docs:`).
- Guarda capturas de terminal, ramas y PRs para el reporte.
