# ResumenCadena.tsx

Comentarios de `frontend/src/components/inscripcion-form/ResumenCadena.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).

> En el codigo quedaron 1 marcas de traspaso (`◽` `📌` `🔳`): esas NO se movieron.

### L15 (antes de) `export function ResumenCadena({`

```ts
// Dashboard de "lo que ya llenaste" en la cadena -- quien lo usa (FormularioInscripciones)
// decide CUANDO mostrarlo (solo escritorio, via ResizablePanel: ver ese archivo) y le da su
// ancho (arrastrando el handle del panel), este componente solo llena ese espacio. Si no hay
// nada que mostrar todavia, null -- Presentacional puro: los ids ya llegan resueltos a texto
// legible.
//
// h-full + CardContent con su propio scroll para no reventar la altura del panel que le
// haya tocado. Cada seccion nueva entra con un fade+slide (tw-animate-css, ya usado en el
// resto del proyecto).
```

### L20 (antes de) `ref?: Ref<HTMLDivElement>`

```ts
  // Prop normal en React 19 (sin forwardRef) -- FormularioInscripciones lo usa para medir el
  // Card y animar la transformacion del paso recien completado hacia su fila nueva aca.
```
