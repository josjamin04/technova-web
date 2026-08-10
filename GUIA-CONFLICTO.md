# Fase 5 — Conflicto en `contacto.html` (Jamín + Lizet)

La práctica pide **provocar un conflicto a propósito** y resolverlo. Este
instructivo está probado: los comandos de abajo se ejecutaron y Git sí marca el
conflicto. Participan **dos personas distintas**, porque el profesor va a
revisar que las dos aparezcan como autoras en el historial.

---

## Antes de empezar (importante)

**La Fase 5 va al final, no antes.** Primero se integran a `main` el rediseño de
Jamín, las páginas de Isra y las de Lizet, siguiendo `docs/plan-de-commits.md`.
Si se hace el conflicto primero, al integrar el rediseño `contacto.html` va a
volver a chocar y el historial queda enredado.

Comprueba que `main` está al día y que ya trae el `contacto.html` rediseñado:

```bash
git checkout main
git pull origin main
grep "Versión base, antes de la Fase 5" contacto.html   # debe encontrarlo
```

Ese comentario marca el punto de partida. Si no aparece, todavía falta integrar
el rediseño.

---

## La idea en una frase

Los dos van a editar **la misma parte del archivo** partiendo del **mismo punto
de `main`**. Cuando se junten los dos trabajos, Git no podrá decidir cuál dejar.

| Persona | Rama | Qué cambia |
|---|---|---|
| **Lizet** | `lizet-contacto` | Agrega la referencia de ubicación a la dirección y una fila de **Horario** |
| **Jamín** | `jamin-contacto` | Agrega el piso a la dirección y una fila de **Teléfono** |

Los dos tocan la línea de la dirección y meten una fila nueva en el mismo lugar.
Por eso choca.

---

## Paso 1 — Lizet hace su cambio

**Este es el archivo que le pasas a Lizet: `fase5/contacto-lizet.html`.**

Mejor todavía: en lugar de mandarle el archivo, mándale estas instrucciones para
que **ella haga la edición con sus manos**. El commit va a ser suyo de todas
formas, pero así el trabajo también lo es.

> Lizet: en `contacto.html`, dentro de `<ul class="info-list">`:
> 1. En la fila de **Dirección**, agrega al final del `<span>` la referencia
>    `(entre Zaragoza y Landero y Coss)`.
> 2. Justo después de esa fila `</li>`, agrega una fila nueva de **Horario**
>    con el ícono 🕘 y el texto
>    `Lunes a viernes de 9:00 a 18:00 h · sábados de 9:00 a 13:00 h`.

Desde **su** computadora y con **su** cuenta:

```bash
git checkout main
git pull origin main
git checkout -b lizet-contacto

# (edita contacto.html)

git commit -am "feat(contacto): referencia de ubicacion y horario de sabado"
git push -u origin lizet-contacto
```

---

## Paso 2 — Jamín hace el suyo, partiendo otra vez de `main`

Esto es lo que provoca el conflicto: **no** partir de la rama de Lizet.

```bash
git checkout main          # main SIN el cambio de Lizet todavía
git checkout -b jamin-contacto

# (edita contacto.html, o copia fase5/contacto-jamin.html encima)

git commit -am "feat(contacto): piso de la oficina y telefono con WhatsApp"
git push -u origin jamin-contacto
```

Antes de seguir, verifica que las dos ramas salieron del mismo punto:

```bash
git merge-base lizet-contacto jamin-contacto
git log --oneline --graph --all -8
```

---

## Paso 3 — Integrar la primera rama (entra limpia)

En GitHub, abre el Pull Request de `lizet-contacto` hacia `main` y fusiónalo.
Va a entrar sin problemas. Luego, en tu máquina:

```bash
git checkout main
git pull origin main
```

---

## Paso 4 — Integrar la segunda: aquí truena

```bash
git merge jamin-contacto
```

Git responde:

```
Auto-merging contacto.html
CONFLICT (content): Merge conflict in contacto.html
Automatic merge failed; fix conflicts and then commit the result.
```

Y `git status` muestra:

```
UU contacto.html
```

**📸 Captura 1:** esta pantalla de la terminal.

Al abrir `contacto.html` vas a ver las marcas. Habrá **dos zonas** en conflicto:

```html
<<<<<<< HEAD
      <!-- Datos de la oficina · aporte de Lizet (rama lizet-contacto) -->
=======
      <!-- Datos de la oficina · aporte de Jamín (rama jamin-contacto) -->
>>>>>>> jamin-contacto
```

```html
<<<<<<< HEAD
              <span>Av. Independencia 1234, Col. Centro, Veracruz, Ver. (entre Zaragoza y Landero y Coss)</span>
            </div>
          </li>
          <li>
            <div class="ico" aria-hidden="true">🕘</div>
            <div>
              <b>Horario</b>
              <span>Lunes a viernes de 9:00 a 18:00 h · sábados de 9:00 a 13:00 h</span>
=======
              <span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver.</span>
            </div>
          </li>
          <li>
            <div class="ico" aria-hidden="true">📞</div>
            <div>
              <b>Teléfono</b>
              <span>+52 229 123 4567 · también por WhatsApp</span>
>>>>>>> jamin-contacto
```

**📸 Captura 2:** el archivo abierto con las marcas `<<<<<<<`.

### Cómo se leen las marcas

- Entre `<<<<<<< HEAD` y `=======` está lo que ya estaba en `main` (**Lizet**).
- Entre `=======` y `>>>>>>>` está lo que traía la rama que entra (**Jamín**).
- Las tres marcas son texto que Git metió al archivo: **hay que borrarlas**.

---

## Paso 5 — Resolver

No se trata de escoger una y tirar la otra: la versión correcta **conserva los
dos aportes**. Queda así, sin ninguna marca de conflicto:

- **Dirección:** `Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver. (entre Zaragoza y Landero y Coss)`
  — el piso lo puso Jamín, la referencia la puso Lizet
- **Teléfono:** aporte de Jamín
- **Correo:** ya venía en la base
- **Horario:** aporte de Lizet

Está resuelto en `fase5/contacto-resuelto.html`. Puedes copiarlo encima, pero
**revísalo antes de confiarte**:

```bash
grep -c "<<<<<<<\|=======\|>>>>>>>" contacto.html   # tiene que decir 0
```

**📸 Captura 3:** el archivo ya limpio, con los cuatro datos juntos.

```bash
git add contacto.html
git commit -m "merge: resuelve conflicto en contacto.html conservando ambos aportes"
git push origin main
```

---

## Paso 6 — Evidencia para el reporte

Guarda estas cinco capturas:

1. La terminal con `CONFLICT (content): Merge conflict in contacto.html`
2. El archivo con las marcas `<<<<<<<`, `=======`, `>>>>>>>`
3. El archivo ya resuelto, sin marcas
4. `git log --oneline --graph --all` mostrando las dos ramas uniéndose
5. La página `contacto.html` abierta en el navegador con los cuatro datos

Para la número 4:

```bash
git log --oneline --graph --all -12
```

Se debe ver algo así, con el commit de merge arriba y **las dos ramas**
naciendo del mismo punto:

```
*   f8535d8 merge: resuelve conflicto en contacto.html conservando ambos aportes
|\
| * 875a513 feat(contacto): piso de la oficina y telefono con WhatsApp
* |   af1f5a3 Merge pull request: lizet-contacto
|\ \
| |/
|/|
| * ace19b5 feat(contacto): referencia de ubicacion y horario de sabado
|/
* 6801b0b base: contacto.html
```

Y para probar que fueron dos personas distintas:

```bash
git log --pretty="%h  %an  %s" -6
```

Debe aparecer `lizetvera02` como autora de su commit y `josjamin04` del otro.
**Si los dos commits salen a nombre de la misma cuenta, la Fase 5 no cuenta**:
revisa que Lizet haya configurado su `user.name` y `user.email` antes de
commitear.

---

## Si algo sale mal

**El merge entró sin conflicto.** Las dos ramas no partieron del mismo punto, o
alguna de las dos no cambió las líneas indicadas. Deshaz y repite:

```bash
git reset --hard origin/main
```

**Te arrepentiste a medio conflicto.** Cancela el merge y vuelve a como estabas:

```bash
git merge --abort
```

**Quedó una marca `>>>>>>>` en el archivo.** El navegador la va a mostrar como
texto en la página. Búscala y bórrala:

```bash
grep -n "<<<<<<<\|=======\|>>>>>>>" contacto.html
```
