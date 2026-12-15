# FormacionesComplementariasEditor.tsx

Comentarios de `frontend/src/components/inscripcion-form/FormacionesComplementariasEditor.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L8 (antes de) `export function FormacionesComplementariasEditor({`

```ts
// Lista editable (agregar/quitar/editar texto) de formaciones
// complementarias -- misma UI para las dos situaciones donde aparece: las
// "nuevas" del flujo "crear" (formacionesNuevas, todo con id null porque la
// Inscripcion todavia no existe) y las "editables" del flujo "actualizar"
// (formacionesEditables, mezcla de filas con id real y filas recien
// agregadas). El diff contra lo que habia antes se resuelve en el hook, no
// aca -- este componente solo junta texto.
```
