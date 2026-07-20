# Guía del CONFLICTO (Fase 5) — Jamín + Lizet

La práctica pide **provocar un conflicto a propósito** en `contacto.html` y luego
resolverlo. Aquí el paso a paso exacto. Lo hacen **dos personas**: Lizet y Jamín.

> La idea: los dos editan **la misma línea** del archivo en ramas distintas.
> Cuando se intente juntar el trabajo, Git no sabrá cuál versión dejar → conflicto.
> Jamín (administrador) lo resuelve dejando la versión final correcta.

---

## Paso 1 — Crear la página de contacto base (Jamín)

Jamín sube `contacto.html` y `js/contacto.js` a `main` (vía su rama y PR normal).
Dentro tiene una línea con los datos de la oficina, por ejemplo:

```html
<span>Av. Independencia 1234, Col. Centro, Veracruz, Ver.</span>
```

---

## Paso 2 — Lizet edita esa línea en SU rama

```bash
git checkout main
git pull origin main
git checkout -b conflicto-lizet-contacto
```

Lizet cambia la dirección (por ejemplo agrega el piso):

```html
<span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver.</span>
```

```bash
git commit -am "fix(contacto): agrega piso a la direccion de la oficina"
git push -u origin conflicto-lizet-contacto
```

---

## Paso 3 — Jamín edita LA MISMA línea en OTRA rama

Al mismo tiempo, **partiendo de main otra vez** (sin la versión de Lizet):

```bash
git checkout main
git checkout -b conflicto-jamin-contacto
```

Jamín cambia la MISMA línea de forma distinta (agrega el teléfono con WhatsApp):

```html
<span>Av. Independencia 1234, Col. Centro, Veracruz, Ver. — Tel. 229 123 4567 (WhatsApp)</span>
```

```bash
git commit -am "fix(contacto): agrega telefono con nota de WhatsApp"
git push -u origin conflicto-jamin-contacto
```

---

## Paso 4 — Provocar el conflicto (Jamín)

Primero se integra una rama sin problema:

```bash
git checkout main
git merge conflicto-lizet-contacto   # entra bien
```

Ahora se intenta integrar la otra, que toca la misma línea:

```bash
git merge conflicto-jamin-contacto   # ⚠️ CONFLICTO
```

Git mostrará algo así dentro de `contacto.html`:

```
<<<<<<< HEAD
<span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver.</span>
=======
<span>Av. Independencia 1234, Col. Centro, Veracruz, Ver. — Tel. 229 123 4567 (WhatsApp)</span>
>>>>>>> conflicto-jamin-contacto
```

👉 **Toma captura de esta pantalla** — es la evidencia del conflicto.

---

## Paso 5 — Resolver (Jamín)

Se edita el archivo a mano y se deja **una sola versión final** que combine lo
mejor de ambas, borrando las marcas `<<<<<<<`, `=======`, `>>>>>>>`:

```html
<span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver.</span>
...
<span>+52 229 123 4567 (también WhatsApp)</span>
```

(En la versión final que ya te entregamos, la dirección con piso y el teléfono
con WhatsApp aparecen juntos y correctos.)

Luego:

```bash
git add contacto.html
git commit -m "merge: resuelve conflicto en contacto.html (direccion + telefono)"
git push origin main
```

---

## Paso 6 — Evidencia

Guarda para el reporte:
1. Captura del conflicto (las marcas `<<<<<<<`).
2. Captura del archivo ya resuelto.
3. La salida de `git log --oneline` mostrando el commit de merge.

Con esto cumples la Fase 5 y el punto 5 de las evidencias.
