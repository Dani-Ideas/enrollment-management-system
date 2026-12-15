# CampoVistaDetalle.tsx

Comentarios de `frontend/src/components/inscripcion-form/CampoVistaDetalle.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L7 (antes de) `type Props =`

```ts
// Lista de solicitudes, en dos modos -- mismos datos (InscripcionDTO[]), distinto click:
//
// "detalle": fila con boton "Ver detalle" que expande/colapsa un <DetalleInscripcion>
// in-place, una sola fila abierta a la vez (rama "lista" -- solo consultar, no hay
// adonde navegar).
//
// "seleccionar": la fila ENTERA es un boton que llama a onSeleccionar(id) -- elegir una
// solicitud para pasar al siguiente paso (rama "actualizar": elegir cual editar).
```
