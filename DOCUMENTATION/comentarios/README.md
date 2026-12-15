# Comentarios del codigo

El codigo de `frontend/src` quedo **pelado**: los comentarios explicativos viven aca, uno
por archivo, con la linea donde irian. Lo unico que sigue en el codigo son las **marcas de
traspaso**, que son una linea cada una y existen para encontrar esas funcionalidades sin
leer nada:

| | | | |
|---|---|---|---|
| `◽` resumen | `📌` pasos dinamicos | `🔳` clonar | `⭐` envio HTTP |
| `🧭` navegacion | `📊` panel/tablero | `📋` plantillas | `👤` perfiles |
| `📧` correos | `⏰` recordatorios | | |

`grep -rn "◽\|📌\|🔳\|⭐\|🧭\|📊\|📋\|👤\|📧\|⏰" frontend/src back/src`.

Hoy: **186 bloques** de comentario fuera del codigo, en 31 archivos, y **53 marcas** dentro.

## Como leerlo

Cada archivo de aca abajo se llama igual que el de codigo, con `.md` al final, y esta en la
misma ruta. Dentro, cada bloque dice:

- **`L42 (antes de)`** -- en que linea del archivo YA PELADO va el comentario, y antes de que
  linea de codigo. Esa linea de codigo es el ancla: si los numeros se corren, buscala a ella.
- **`L42 (al final de la linea)`** -- comentario que iba pegado al final de esa linea.

## Archivos

| Archivo | Comentarios | Marcas |
|---|---:|---:|
| [`frontend/src/components/inscripcion-form/useInscripcionForm.ts`](frontend/src/components/inscripcion-form/useInscripcionForm.ts.md) | 47 | 23 |
| [`frontend/src/routes/inscripciones/FormularioInscripciones.tsx`](frontend/src/routes/inscripciones/FormularioInscripciones.tsx.md) | 24 | 15 |
| [`frontend/src/components/ui/chevron-stepper.tsx`](frontend/src/components/ui/chevron-stepper.tsx.md) | 21 |  |
| [`frontend/src/api/types.ts`](frontend/src/api/types.ts.md) | 19 |  |
| [`frontend/src/components/inscripcion-form/types.ts`](frontend/src/components/inscripcion-form/types.ts.md) | 13 | 9 |
| [`frontend/src/components/ui/DrillMenu.tsx`](frontend/src/components/ui/DrillMenu.tsx.md) | 9 |  |
| [`frontend/src/router.tsx`](frontend/src/router.tsx.md) | 8 |  |
| [`frontend/src/index.css`](frontend/src/index.css.md) | 7 | 1 |
| [`frontend/src/routes/RootLayout.tsx`](frontend/src/routes/RootLayout.tsx.md) | 5 |  |
| [`frontend/src/api/client.ts`](frontend/src/api/client.ts.md) | 4 |  |
| [`frontend/src/components/inscripcion-form/CamposInscripcionCompletos.tsx`](frontend/src/components/inscripcion-form/CamposInscripcionCompletos.tsx.md) | 3 |  |
| [`frontend/src/components/inscripcion-form/PasosNavegacion.tsx`](frontend/src/components/inscripcion-form/PasosNavegacion.tsx.md) | 3 | 1 |
| [`frontend/src/components/inscripcion-form/ResumenCadena.tsx`](frontend/src/components/inscripcion-form/ResumenCadena.tsx.md) | 2 | 1 |
| [`frontend/src/components/inscripcion-form/ResumenVoBo.tsx`](frontend/src/components/inscripcion-form/ResumenVoBo.tsx.md) | 2 |  |
| [`frontend/src/main.tsx`](frontend/src/main.tsx.md) | 2 |  |
| [`frontend/src/routes/HomePage.tsx`](frontend/src/routes/HomePage.tsx.md) | 2 |  |
| [`frontend/src/components/inscripcion-form/AvisoVersionesPanel.tsx`](frontend/src/components/inscripcion-form/AvisoVersionesPanel.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/BotonesCadena.tsx`](frontend/src/components/inscripcion-form/BotonesCadena.tsx.md) | 1 | 2 |
| [`frontend/src/components/inscripcion-form/CampoCatalogo.tsx`](frontend/src/components/inscripcion-form/CampoCatalogo.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/CampoDatosProyecto.tsx`](frontend/src/components/inscripcion-form/CampoDatosProyecto.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/CampoResponsables.tsx`](frontend/src/components/inscripcion-form/CampoResponsables.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/CampoSelect.tsx`](frontend/src/components/inscripcion-form/CampoSelect.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/CampoVistaDetalle.tsx`](frontend/src/components/inscripcion-form/CampoVistaDetalle.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/ChecklistEditor.tsx`](frontend/src/components/inscripcion-form/ChecklistEditor.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/DetalleInscripcion.tsx`](frontend/src/components/inscripcion-form/DetalleInscripcion.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/DocumentoPanel.tsx`](frontend/src/components/inscripcion-form/DocumentoPanel.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/FormacionesComplementariasEditor.tsx`](frontend/src/components/inscripcion-form/FormacionesComplementariasEditor.tsx.md) | 1 |  |
| [`frontend/src/components/inscripcion-form/PruebasEditor.tsx`](frontend/src/components/inscripcion-form/PruebasEditor.tsx.md) | 1 |  |
| [`frontend/src/components/ui/resizable.tsx`](frontend/src/components/ui/resizable.tsx.md) | 1 |  |
| [`frontend/src/hooks/useMediaQuery.ts`](frontend/src/hooks/useMediaQuery.ts.md) | 1 | 1 |
| [`frontend/src/routes/inscripciones/SalirSitioPage.tsx`](frontend/src/routes/inscripciones/SalirSitioPage.tsx.md) | 1 |  |

## ⭐ El envio HTTP: crear y actualizar son DOS envios

Esta seccion es la explicacion larga de las marcas `⭐`; en el codigo quedaron solo las 11
lineas de una frase. `grep -rn "⭐" frontend/src`.

Ni crear ni actualizar son una sola peticion: hay un **primer envio que crea/actualiza la
inscripcion de primaria** y un **segundo envio con todo lo que cuelga de ella**. Las marcas
estan en los puntos donde se decide si el segundo sale, y con que id.

### Crear: el segundo envio cuelga del id de la primaria

1. **HTTP 1** -- `crearSolicitudMutation` (POST de la primaria + sus formaciones
   complementarias). De su respuesta lo unico que importa despues es
   `data.solicitud.id`.
2. Su `onSuccess` desbloquea **toda** la cadena de un saque (`desbloquearHasta(ultimoPaso)`)
   y salta a `confirmar-creacion`. Desde ahi el usuario puede seguir llenando secundaria,
   universidad y paneles sin volver al paso 1 -- pero **nada de eso se envio todavia**.
3. **HTTP 2** -- `enviarSecuenciaCadena(hastaPaso)`: una sola funcion `async` que hace
   `await` tras `await`, en orden, todo lo que falte. Arranca con el **candado**: lee
   `crearSolicitudMutation.data?.solicitud.id` y si es `undefined` **tira**. Por eso el
   segundo envio no puede salir antes del primero aunque se fuerce la navegacion: el id no
   vive en un estado propio que alguien pueda dejar sucio, se lee de la respuesta del HTTP 1
   que TanStack Query tiene guardada.
4. Dentro, cada peticion esta condicionada **dos** veces:
   - por `alcanza(paso)` -- el paso existe en el flujo (`📌`, depende de accion+ambiente) **y**
     el usuario llego hasta ahi. Un paso que no existe no dispara su peticion;
   - por **tener el id del padre**. La secundaria nace con `primariaId` de padre; la
     universidad exige `secundariaId !== null`. Si la secundaria no se creo, la universidad
     **no se intenta** (no es un error, simplemente no sale).
5. Los ids recien creados se guardan en estado (`setSolicitudSecundariaId`,
   `setSolicitudUniversidadId`) y la condicion de crear es `=== null`: por eso un segundo
   envio **no duplica** lo que ya existe, lo saltea.
6. `cadenaMutation` envuelve todo eso para tener **un solo** `isPending`. Con el se apagan los
   dos botones de `BotonesCadena` y se bloquea la navegacion completa
   (`bloqueadoGlobalmente` en `PasosNavegacion`): no hay forma de disparar dos cadenas a la
   vez. El error se muestra una sola vez, en el `isError` de esa misma mutacion.
7. **Si un `await` intermedio falla, lo que ya se envio queda enviado** -- no hay rollback ni
   transaccion. Los ids en estado hacen que reintentar continue donde quedo. Y `crearOtra()`
   llama a `crearSolicitudMutation.reset()`, con lo cual la cadena vuelve a quedar sin id y
   el candado del punto 3 vuelve a cerrarse.

### Actualizar: los dos envios ya tienen id

Aca no hay espera: `actualizarCargaMutation` ya trajo la cadena entera y dejo
`solicitudIdActual`, `solicitudSecundariaId` y `solicitudUniversidadId` cargados.

- **HTTP 1** -- `actualizarSolicitudMutation` (PUT de la primaria; es el unico nivel que
  manda formaciones complementarias).
- **HTTP 2** -- `actualizarSecundariaMutation` / `actualizarUniversidadMutation` para los
  datos, y `guardarPanelesPrimaria/Secundaria/UniversidadMutation` para
  checklist/pruebas/documento/aviso. Cada una gateada por su propio id (`=== null` ⇒ no
  envia) y por `huboCambiosX`. Son **instancias separadas por nivel** a proposito: asi el
  `isPending`/`isError` de un nivel no se pisa con el de otro cuando el usuario navega de un
  paso a otro sin guardar.
- La diferencia de fondo con crear: aca **cada nivel se guarda solo**, cuando el usuario lo
  pide; en crear todo sale en una secuencia unica porque los ids se van generando en el
  camino.

### Las 11 marcas

| Archivo | Marca | Que controla |
|---|---|---|
| `useInscripcionForm.ts` | `⭐ HTTP 1 de 2 (crear)` | `crearSolicitudMutation`: el POST de la primaria |
| `useInscripcionForm.ts` | `⭐ HTTP 1 de 2 (actualizar)` | `actualizarSolicitudMutation`: el PUT de la primaria |
| `useInscripcionForm.ts` | `⭐ HTTP 2 de 2` | `enviarSecuenciaCadena()`: la secuencia entera |
| `useInscripcionForm.ts` | `⭐ CANDADO` | el `throw` si no hay id de primaria |
| `useInscripcionForm.ts` | `⭐ ENCADENADO` | secundaria cuelga de primaria, universidad de secundaria |
| `useInscripcionForm.ts` | `⭐ CONTROL DEL HTTP 2` | `cadenaMutation`: un solo envio en vuelo |
| `useInscripcionForm.ts` | `⭐ HTTP 2 (actualizar)` x2 | PUT por nivel y paneles por nivel |
| `BotonesCadena.tsx` | `⭐ Unico disparador del HTTP 2` | manda `hastaPaso`, se apaga con `isPending` |
| `FormularioInscripciones.tsx` | `⭐ navegacion bloqueada` | la nav entera mientras vuela el HTTP 2 |
| `FormularioInscripciones.tsx` | `⭐ Unico disparador del HTTP 1` | el boton "Finalizar y crear" |

## Volver a meterlos

La extraccion se verifico con un round-trip: reinyectar los bloques en su linea devuelve el
archivo original caracter por caracter. Si queres un comentario de vuelta en el codigo,
copialo a la linea que dice su bloque.
