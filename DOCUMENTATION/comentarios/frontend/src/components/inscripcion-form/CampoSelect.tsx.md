# CampoSelect.tsx

Comentarios de `frontend/src/components/inscripcion-form/CampoSelect.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L31 (antes de) `export function CampoSelect({`

```ts
// "Encontrar una solicitud existente" -- sin "filtros", es solo busqueda por numero
// exacto (mismo bloque de siempre, usado por "actualizar": elegir cual editar). Con
// "filtros", agrega un toggle y un SEGUNDO modo (estado/sistema/ambiente) -- nunca los
// dos modos juntos, uno tapa al otro (usado por "lista": solo consultar). La lista en si
// que arman esos filtros se renderiza aparte, con CampoVistaDetalle -- aca solo van los
// controles y el loading/error/vacio de esa lista.
```
