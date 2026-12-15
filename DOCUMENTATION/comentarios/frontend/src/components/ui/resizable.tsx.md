# resizable.tsx

Comentarios de `frontend/src/components/ui/resizable.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L25 (antes de) `function ResizableHandle({`

```ts
// El "group" (clase, no el Group del carousel) es lo que permite que el icono de agarre de
// adentro lea la orientacion -- Separator pone aria-orientation en si mismo segun el Group
// padre, pero no lo propaga a sus hijos, asi que el grip usa group-aria-[orientation=...]
// para leerlo igual.
//
// OJO: aria-orientation describe la LINEA del separador, no la orientacion del Group --
// un Group horizontal (paneles lado a lado) tiene una linea VERTICAL entre ellos, por eso
// ahi aria-orientation="vertical" (confirmado corriendo esto: lo tenia al reves y el handle
// se estiraba al 100% del ancho). Las clases base (sin variante) son esa linea vertical, y
// la variante aria-[orientation=horizontal] la rota para un Group vertical.
```
