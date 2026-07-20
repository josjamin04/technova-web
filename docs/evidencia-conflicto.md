# Evidencia del conflicto — Fase 5

## Archivo en conflicto
`contacto.html` — línea con los datos de la oficina.

## Cómo se generó
- **Lizet** (rama `conflicto-lizet-contacto`) editó la dirección agregando el piso.
- **Jamín** (rama `conflicto-jamin-contacto`) editó la misma línea agregando el teléfono.
- Al integrar ambas ramas en `main`, Git no pudo decidir y marcó el conflicto.

## Conflicto mostrado por Git
```
<<<<<<< HEAD
<span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver.</span>
=======
<span>Av. Independencia 1234, Col. Centro, Veracruz, Ver. — Tel. 229 123 4567 (WhatsApp)</span>
>>>>>>> conflicto-jamin-contacto
```
> [Insertar captura de pantalla del conflicto]

## Resolución
El administrador (Jamín) dejó una versión final que combina ambos aportes,
eliminando las marcas de conflicto:
```html
<span>Av. Independencia 1234, piso 3, Col. Centro, Veracruz, Ver.</span>
...
<span>+52 229 123 4567 (también WhatsApp)</span>
```
> [Insertar captura del archivo resuelto]

## Commit de resolución
```
merge: resuelve conflicto en contacto.html (direccion + telefono)
```
> [Insertar captura de git log mostrando el merge]
