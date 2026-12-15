# CampoCatalogo.tsx

Comentarios de `frontend/src/components/inscripcion-form/CampoCatalogo.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L10 (antes de) `export function CampoCatalogo({`

```ts
// Grupo de 3 <select> (Estado/Sistema/Ambiente) ligados a "form" via
// form.Field -- usado tanto en el paso "Catálogo" del flujo "crear" como en
// el paso "Editar campos" del flujo "actualizar". mostrarPlaceholder=false
// en "actualizar" (el baseline ya trae un id valido cargado, no hace falta
// la opcion "Seleccioná...").
```
