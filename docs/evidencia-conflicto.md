# Evidencia del conflicto — Fase 5

## Archivo en conflicto
`contacto.html` — bloque "Datos de la oficina" (`<ul class="info-list">`).

## Integrantes involucrados

| Integrante | Cuenta | Rama | Aporte |
|---|---|---|---|
| Lizet Del Carmen Martínez Vera | `lizetvera02` | `lizet-contacto` | Referencia de ubicación en la dirección + fila de Horario |
| José Jamín García García | `josjamin04` | `jamin-contacto` | Piso de la oficina en la dirección + fila de Teléfono |

## Cómo se generó
Las dos ramas partieron del **mismo commit** de `main` y editaron **las mismas
líneas**: la dirección y la fila que va inmediatamente después. Al integrar la
segunda rama, Git no pudo decidir qué versión conservar.

```
Auto-merging contacto.html
CONFLICT (content): Merge conflict in contacto.html
Automatic merge failed; fix conflicts and then commit the result.
```

```
$ git status --short
UU contacto.html
```

> [Insertar captura 1: la terminal con el mensaje de CONFLICT]

## Conflicto mostrado por Git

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

> [Insertar captura 2: el archivo con las marcas de conflicto]

## Resolución

El administrador (Jamín) **no descartó ninguna de las dos versiones**: la
dirección final combina el piso (aporte de Jamín) con la referencia de calles
(aporte de Lizet), y se conservaron las dos filas nuevas.

| Dato | Viene de |
|---|---|
| Dirección con piso **y** referencia de calles | Los dos |
| Teléfono con WhatsApp | Jamín |
| Correo | Versión base |
| Horario con sábados | Lizet |

```html
<span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver. (entre Zaragoza y Landero y Coss)</span>
<span>+52 229 123 4567 · también por WhatsApp</span>
<span>contacto@technova.mx</span>
<span>Lunes a viernes de 9:00 a 18:00 h · sábados de 9:00 a 13:00 h</span>
```

Se eliminaron las marcas `<<<<<<<`, `=======` y `>>>>>>>`. Comprobación:

```
$ grep -c "<<<<<<<\|=======\|>>>>>>>" contacto.html
0
```

> [Insertar captura 3: el archivo resuelto]
> [Insertar captura 5: la página abierta en el navegador]

## Commit de resolución

```
merge: resuelve conflicto en contacto.html conservando ambos aportes
```

## Historial resultante

```
*   merge: resuelve conflicto en contacto.html conservando ambos aportes
|\
| * feat(contacto): piso de la oficina y telefono con WhatsApp      (josjamin04)
* |   Merge pull request: lizet-contacto
|\ \
| |/
|/|
| * feat(contacto): referencia de ubicacion y horario de sabado     (lizetvera02)
|/
* base: contacto.html
```

> [Insertar captura 4: salida de git log --oneline --graph --all]
