# types.ts

Comentarios de `frontend/src/components/inscripcion-form/types.ts`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).

> En el codigo quedaron 9 marcas de traspaso (`◽` `📌` `🔳`): esas NO se movieron.

### L1 (antes de) `(fin del archivo)`

```ts
// Tipos y constantes compartidas entre FormularioPagoPage.tanstack.tsx e
// InscripcionWizard.tanstack.tsx (via useInscripcionForm) -- antes vivian
// duplicadas, una copia identica en cada archivo.
```

### L4 (antes de) `export interface FormacionComplementariaEditable {`

```ts
// Fila de "formacion complementaria" en edicion -- id null significa "todavia no existe
// en el backend" (tanto una fila recien agregada en el flujo "actualizar" como
// cualquier fila del flujo "crear", donde la Inscripcion en si tampoco existe todavia).
```

### L9 (antes de) `export interface CamposFormulario {`

```ts
// Campos del formulario en su forma "de UI": todo string (lo que dan los
// <input>/<select> nativos) -- se convierten a numero/InscripcionRequestDTO
// recien al mandar la peticion (ver camposADto en useInscripcionForm). Un
// solo tipo para crear Y editar porque son los mismos 11 campos del mismo
// InscripcionRequestDTO.
```

### L38 (antes de) `export const CORTE_ESCRITORIO = "(min-width: 1024px)"`

```ts
// Corte a partir del cual la pagina se arma como ResizablePanelGroup: Resumen de la cadena
// (arrastrable/colapsable) + formulario. Por debajo es una sola columna angosta y el Resumen
// no se monta -- es el mismo 1024px que el breakpoint "lg" de Tailwind, pero aca hace falta
// como media query de verdad (useMediaQuery) porque cambia el ARBOL, no solo las clases.
```

### L41 (antes de) `export const PANEL_RESUMEN = {`

```ts
// Medidas del layout de escritorio que NO pueden ser un token CSS: react-resizable-panels
// las recibe por prop (defaultSize/minSize/maxSize/collapsedSize), no por clase, y no
// acepta var(). Centralizadas aca igual, al lado del corte, para que el JSX no vuelva a
// tener numeros sueltos. Las que SI son clases (alturas del wizard, anchos del marco de
// pagina, tipografia) son tokens en index.css.
```

### L45 (antes de) `colapsado: "0px",`

```ts
  // collapsedSize 0 = el panel desaparece del todo; de esto depende la lectura
  // "0 pixeles ES colapsado" del onResize (ver FormularioInscripciones).
```

### L49 (antes de) `export const ALTO_ENCABEZADO_ESCRITORIO = "96px"`

```ts
// Alto del panel del encabezado dentro del grupo vertical (no se arrastra).
```

### L51 (antes de) `export function aInputDatetime(iso: string | null): string {`

```ts
// El backend guarda LocalDateTime ("2026-03-01T10:00:00"); el input
// type="datetime-local" solo entiende hasta el minuto -- truncar alcanza (el
// backend acepta LocalDateTime sin segundos igual).
```

### L56 (antes de) `// 📌 PASOS DINAMICOS: el id de cada paso -- nunca su numero.`

```ts
// PASOS por rama -- sin paso de "elegir accion": la accion llega por la URL
// (?accion=..., la elige el submenu de HomePage), asi que el paso 0 ya es el primero
// real de cada rama.
//
// Los pasos NO dependen solo de la accion: dependen tambien del AMBIENTE de la inscripcion.
// Los pasos de checklist/pruebas/documentacion existen unicamente en el ambiente principal
// (el de id mas chico del catalogo, ver llevaPaneles en useInscripcionForm); en
// cualquier otro ambiente la inscripcion es solo sus datos, y esos pasos -- con sus
// peticiones HTTP -- no existen: "crear" pasa de 8 pasos a 5 y "actualizar"/"consultar" de
// 7 a 4. Por eso un paso se identifica por su ID (PasoCadena) y nunca por su numero: el
// indice del mismo paso logico cambia segun el ambiente.
//
// NO hay un paso de Confirmacion por nivel. Antes cada nivel tenia dos (uno repitiendo los
// campos que se acababan de llenar y otro con el VoBo), 13 pasos en total: no aportaban nada
// -- los campos estan en el paso de arriba, el Resumen lateral ya muestra lo guardado, y
// crear una inscripcion son 2 peticiones HTTP (la Primaria y sus formaciones) y actualizarla
// una sola; no hay nada "pesado" que avisar antes de mandar (clonar desde otra solicitud
// suma un GET, pero eso lo pide el usuario explicitamente). Quedan solo dos Confirmaciones
// en "crear": "confirmar-creacion", que precede al POST de la Primaria, y "confirmar-cadena",
// que muestra el resultado de "Finalizar y enviar". El VoBo que devuelve el servidor y los
// botones de la cadena viven al pie del paso de cada nivel.
//
// "crear": la solicitud de Primaria se crea en "confirmar-creacion" (POST /solicitudes, con
// sus formaciones) y el resto de la cadena es opcional -- paneles de primaria -> solicitud
// de secundaria -> sus paneles -> solicitud de universidad -> sus paneles -- en varias
// peticiones secuenciales (ver enviarSecuenciaCadena en useInscripcionForm) recien cuando el
// usuario elige "Finalizar y enviar" en CUALQUIERA de esos pasos -- el front no valida la
// dependencia entre niveles, eso lo hace el back y responde 409 si no corresponde (nivel
// anterior sin su VoBo completo).
//
// "actualizar"/"consultar" comparten EXACTAMENTE los mismos pasos (recorren toda la
// cadena -- primaria/secundaria/universidad -- con un paso extra al principio para elegir la
// solicitud, ver cargarActualizacion/cargarConsulta en useInscripcionForm): lo unico que
// cambia es si los campos quedan editables con botones "Guardar cambios" (actualizar) o
// deshabilitados de solo lectura (consultar). No tienen "confirmar-cadena": terminan en el
// ultimo paso del nivel universidad, donde esta el boton para elegir otra solicitud.
```

### L69 (antes de) `// 📌 PASOS DINAMICOS: la lista de pasos del flujo actual. "conPaneles" es el ambiente.`

```ts
// La lista de pasos de un flujo, EN ORDEN -- unica fuente de verdad de cuantos pasos hay y
// en que posicion cae cada uno. El indice de un paso es su posicion aca (ver pasoDe/trasPaso
// en useInscripcionForm), y el Carousel monta exactamente estos slides, en este orden.
```

### L100 (antes de) `// 📌 PASOS DINAMICOS: la etiqueta de cada paso, por accion.`

```ts
// El MISMO paso logico se llama distinto segun la rama: en "crear" se esta llenando algo
// nuevo ("Datos de la inscripcion primaria") y en "actualizar"/"consultar" se esta mirando
// algo que ya existe ("Inscripcion primaria").
```

### L137 (antes de) `export interface ChecklistItemEditable {`

```ts
// Fila editable de checklist -- "id" null significa "todavia no existe en el backend".
// Reemplaza al viejo checklist fijo de firmas booleanas (FirmaItem/FIRMAS_DIPLOMA_*): ahora
// es una lista dinamica de actividades, cada una con su propio estado/responsable.
```

### L179 (antes de) `export interface DocumentoEditable {`

```ts
// Documento y aviso de versiones son 1:1 con la solicitud -- un solo objeto, no una lista.
```
