# ChecklistEditor.tsx

Comentarios de `frontend/src/components/inscripcion-form/ChecklistEditor.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L17 (antes de) `export function ChecklistEditor({`

```ts
// Lista editable (agregar/quitar/editar) de filas de checklist -- reemplaza al viejo
// checklist fijo de firmas booleanas (CampoFirmas): cada fila es una actividad con su propio
// estado/responsable, no un checkbox con nombre fijo. Mismo patron add/remove que
// FormacionesComplementariasEditor. disabled=true (usado por "consultar"): inputs
// deshabilitados, sin botones de agregar/quitar -- solo lectura.
```
