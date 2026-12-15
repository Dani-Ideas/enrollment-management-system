# ResumenVoBo.tsx

Comentarios de `frontend/src/components/inscripcion-form/ResumenVoBo.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L4 (antes de) `export function ResumenVoBo({ voBo }: { voBo: VoBoDTO | null }) {`

```ts
// Lectura (no edicion) del VoBo de un nivel -- SIEMPRE lo que calculo el servidor
// (InscripcionVoBoRecalculador), nunca algo que el front recalcule. Reemplaza a
// ResumenFirmas en las Confirmaciones de la cadena. "voBo" es null si todavia no se guardo
// ningun panel para ese nivel (el servidor no tiene de donde calcularlo).
```

### L5 (antes de) `if (!voBo) {`

```ts
  // "!voBo" (no "voBo === null"): el backend OMITE la clave "voBo" del JSON cuando no hay
  // fila todavia (1:1 opcional), en vez de mandar "voBo: null" -- JSON.parse la deja
  // "undefined", no "null", y un chequeo estricto contra null no lo agarraba (crasheaba
  // leyendo voBo.pruebas de undefined apenas se llegaba a una Confirmacion sin paneles
  // guardados).
```
