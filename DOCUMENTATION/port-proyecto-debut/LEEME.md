# Port del wizard de implantación a proyectoDebut_front

El cambio está aplicado en `frontend/src` y compila limpio con `npx tsc -b --force`.

Los tipos están ajustados a la base: largos de columna, nullabilidad y constraints reales.
El detalle, y las cuatro cosas que hay que confirmar del otro lado, están en
**«Los tipos ahora salen de la base de datos»**, más abajo.

Lo que había roto no eran veinte errores distintos: eran **tres causas** repetidas en
veinte archivos. Las tres están arregladas en la raíz, no parcheadas en cada punto de uso.

---

## Las tres causas

### 1. Cada componente inventaba su propio tipo de catálogo

Casi todos los `Campo*` declaraban, arriba del archivo, lo mismo:

```ts
interface Catalogo {
  data: { id: number; estado?: string; nombre?: string }[] | undefined
  isLoading: boolean
}
```

Eso describe la base **minimizada del ejemplo**, donde la PK de toda tabla se llama `id`.
En producción cada catálogo trae la suya: `idEstado`, `idSistema`, `idResponsable`, y `id`
sólo en ambiente. De ahí salían todos los `TS2322 … 'id' is declared here`.

Ahora el contrato es **uno y genérico**, en `types.ts`:

```ts
export interface ConsultaCatalogo<T> {
  data: T[] | undefined
  isLoading: boolean
  isSuccess: boolean
}
export type ConsultaEstados = ConsultaCatalogo<CatEstadoDto>
// … y los otros cinco
```

Cada componente pide `ConsultaEstados` y TypeScript ya sabe que la PK es `idEstado`. El DTO
viaja **crudo del backend**, sin `.map()` en el hook: era lo que pediste.

Y en el hook ya no hay seis bloques escritos a mano. Hay un helper y seis renglones:

```ts
function catalogo<T>(datos: T[] | undefined) {
  return { data: datos, isLoading: catalogosQuery.isLoading, isSuccess: catalogosQuery.isSuccess }
}
const estadosQuery = catalogo(catalogosQuery.data?.lstCatEstado)
const sistemasQuery = catalogo(catalogosQuery.data?.lstCatSistema)
// …
```

### 2. La pantalla editaba DTOs de request, que no admiten huecos

Una fila de checklist recién agregada no tiene etapa, ni estado, ni responsable. Un
`SolNImplantacionChecklistRequestDto` los pide obligatorios. De ahí venía el
`null as any` de `CHECKLIST_VACIO` y el `TS2345` de `etapaSeleccionada ?? null`.

Tenías razón en que el campo **no puede ser null en el request**. Lo que estaba mal era
pedirle al tipo del request que además hiciera de fila editable. Ahora son dos cosas:

- `ChecklistFilaEditable` — los mismos nombres de campo (`idEtapaImplantacion`, `idEstado`,
  `idResponsable`), pero `| null`. Null significa "todavía sin elegir".
- `filaChecklistADto(fila, idImplantacion)` — convierte, y devuelve `null` si la fila está
  incompleta, así el que envía filtra en vez de mandar basura y esperar el 400.

Lo mismo con `PruebaItemEditable` / `filaPruebaADto`. Cero `as any` en todo el port.

### 3. El DTO trae los catálogos como OBJETO y el JSX los pintaba directo

`SolNImplantacionDto.estado` es un `CatEstadoDto`, no un string. `{solicitud.estado}` no
dibuja nada: revienta en runtime. Y `camposAVistaPrevia()` devolvía un objeto plano
casteado al DTO, que mentía.

Ahora hay un view model, `VistaImplantacion`, con dos constructores:

- `vistaDesdeDto(s)` — una solicitud que ya existe.
- `vistaDesdeCampos(c, catalogos)` — la vista previa de "confirmar", donde todavía no hay DTO.

`DetalleImplantacion` y `CampoVistaDetalle` reciben eso y sólo eso.

---

## Ya está aplicado en `frontend/src`

Esto no es una carpeta para copiar: **el cambio está hecho en el repo**, en su sitio
definitivo. Lo que queda acá es la explicación.

| Dónde | Qué pasó |
|---|---|
| `frontend/src/api/types.ts` | reemplazado por el contrato real, con el DDL de cada tabla anotado |
| `frontend/src/api/client.ts` | reemplazado por el cliente de producción (con el import que sobraba ya quitado) |
| `frontend/src/components/Sol-Implantacion-Form/` | los 20 archivos del port. `CampoComponentes.tsx` sale; entra como `SolNImplantacionComponente.tsx` |
| `frontend/src/hooks/useMediaQuery.ts` | nuevo, lo necesita el hook del wizard |
| `frontend/src/components/Sol-Implantacion-Panel/` (9 archivos), `navegacion/menuSolicitudes.tsx`, `pages/PanelImplantacionPage.tsx` | migrados a los catálogos anidados y a `idImplantacion` |

Copiar a `proyectoDebut_front` es ahora copiar de ruta a ruta igual, sin traducir nada.

`npx tsc -b --force` → **exit 0**. `npm run lint` limpio (quedan los avisos de
`only-export-components` en `components/ui/`, que ya estaban y no son de este cambio).

### El correo se conservó

`CampoCorreoAviso.tsx` y `plantillasCorreo.ts` (los borradores de correo de `6ae08e2`) **no
están en el port**, porque producción no los tiene. Al pisar `FormularioImplantaciones.tsx`
e `index.ts` quedaron desenganchados, así que los volví a conectar sobre el wizard nuevo:
los dos mapeos (`contextoSolicitud`, `datosPasos`), `correosDelPaso`/`bloqueCorreos` y los
tres puntos de uso (checklist, pruebas, Vo.Bo.). Además `plantillasCorreo.ts` se ajustó al
contrato: `componente`/`ubicacion` en vez de `nombre`/`descripcion`, los catálogos del
checklist leídos del objeto anidado, y los dos `case` que faltaban (`implantacion` y
`aviso-versiones`, declarados en `PasoCadena` y sin case — era el TS2366).

De paso se cayó un buscador: `nombreResponsable` ya no hace falta, porque la fila del
checklist trae el responsable entero.

### Una cosa que NO toqué, y hay que decidir

`api/client.ts` apunta a `/proyecto-debut-des/api`, y `vite.config.ts` sigue proxyando
`/SistemaMatriculas/api` hacia `localhost:8080`. O sea: **este repo ya no habla con su
propio backend**. Es la consecuencia inevitable de poner el contrato de producción en
`frontend/`, y no se arregla sin tocar el back, que pediste dejar quieto.

En `proyectoDebut_front` eso está bien: su `vite.config.ts` ya apunta ahí. Acá, si querés
volver a levantar el demo con `npm run dev`, hay que cambiar `API_BASE` o el proxy — son las
cuatro líneas del context root que CLAUDE.md lista.

## Los tipos ahora salen de la base de datos

`_contrato-api-types.ts` ya no es una reconstrucción a ojo. Cada interfaz lleva arriba el
DDL de su tabla —columna, tipo, largo, si acepta null— y cada campo dice a qué columna cae:

```ts
export interface SolNImplantacionComponenteRequestDto {
  id: number | null   // null = fila nueva (la secuencia pone el id)
  componente: string  // NOMBRE      VARCHAR(100) NOT NULL
  version: string     // VERSION     VARCHAR(100) NOT NULL
  ubicacion: string   // DESCRIPCION VARCHAR(100) NOT NULL
}
```

Eso sale de las entidades JPA calcadas del DDL real (`SOL_N_IMPLANTACION`, `IMPL_*`,
`MINIFORM*`, `CAT_*`), no de suposiciones. Dos reglas ordenan todo lo demás:

- **Columna NOT NULL ⇒ el campo no lleva `| null`**, y el texto es obligatorio en la
  pantalla. En Oracle `''` **es** NULL: un string vacío en una columna NOT NULL no se
  guarda como `""`, revienta el insert.
- **`VARCHAR(n)` ⇒ el input lleva `maxLength={n}`.** Ningún campo lo tenía: se podían
  escribir 300 caracteres en una `VARCHAR(100)` y enterarse en el 500, con el texto ya
  perdido. Los largos están en una sola constante, `COLUMNAS`, en `types.ts`.

Los **nombres** de campo los dejé como ya los usa tu backend (`componente`, `ubicacion`,
…), no como las columnas: un DTO puede renombrar y el tuyo lo hace. La columna a la que cae
cada uno está en el comentario, para poder verificar de los dos lados.

### Lo que no concordaba, y cómo quedó

| # | Qué decía | Qué dice la base | Qué hice |
|---|---|---|---|
| 1 | `ubicacion` "(opcional)", ignorada por la validación | `IMPL_COMPONENTE.DESCRIPCION VARCHAR(100) **NOT NULL**` | Obligatoria, con `maxLength`. `componenteValido` exige los tres campos |
| 2 | checklist válido con sección + actividad | `SECCION`, `ACTIVIDAD`, `DESCRIPCION`, `CONEXION` son **las cuatro** NOT NULL | `checklistItemValido` exige las cuatro |
| 3 | comentario de prueba, un campo más | `IMPL_PRUEBAS.COMENTARIO` **NOT NULL** (en checklist sí es nullable) | Obligatorio. Es la única asimetría real entre las dos tablas |
| 4 | se podían agregar N pruebas del mismo tipo | `UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA)` | Aviso en el editor + envío bloqueado. Antes la primera fila entraba y la segunda moría a mitad del envío |
| 5 | `comentario: string` en el checklist | es la **única** columna nullable de la tabla | Viaja `null` cuando está en blanco, no `''` |
| 6 | `pruebas: CatTipoPruebaDto[]` en `ImplantacionCompletaDTO` | ése es el **catálogo** de tipos, no las pruebas | `SolNImplantacionPruebasDto[]` |
| 7 | plantilla de checklist con `id` | `IMPL_CHECKLIST_TEMPLATE` tiene PK **compuesta** `(ORDEN, NOMBRE, ID_TIPO_ARQUITECTURA)` y ningún id propio | El tipo es la lista de filas con su PK. Ver la nota de abajo |
| 8 | `SolNImplantacionDto` sin `solicitudAnteriorId` ni `etapa` | `ID_SOLICITUD_ANTERIOR` existe (NULL, **UNIQUE**) | Los dos agregados. `DetalleImplantacion` muestra la anterior cuando la hay |
| 9 | `descripcion` de la solicitud con largo | es **CLOB** | Sin `maxLength`; nullable en la columna, pero la pantalla la pide igual |
| 10 | `SolNImplantacionResultadoDto` | no hay tabla de resultados en el DDL; el resultado vive en `IMPL_PRUEBAS.RESULTADO` | Declarado con 👀: existe sólo porque `client.ts` lo importa, el wizard no lo toca |

### Cuatro cosas que hay que confirmar del otro lado

**1. `fechaImplantacionPlaneada` vs `FECHA_IMPLANTACION_PLANTEADA`.** La columna es
"plan**te**ada"; tu código lee y escribe "pla**ne**ada". Si tu DTO también dice "Planeada",
está bien y es sólo un nombre distinto al de la columna. Si dice "Planteada", **el campo que
mandás se ignora** y el insert muere por NOT NULL sin decir por qué. Es el error más
silencioso de toda la lista: miralo primero.

**2. `CAT_ETAPA_IMPLANTACION`.** En el DDL de referencia esta tabla **no existe**: modelaba
una cadena Primaria/Secundaria/Universidad que el producto no usa, y se eliminó junto con
las columnas `ID_ETAPA_*`. Tu base sí la tiene todavía (`lstCatEtapaImplantacion` llega en
los catálogos y tu checklist manda `idEtapaImplantacion`), así que la dejé. Hay que
confirmar una sola cosa: si `IMPL_CHECKLIST.ID_ETAPA_IMPLANTACION` sigue siendo NOT NULL, el
select de etapa es obligatorio (así está); si la columna ya no está, se saca el campo de la
fila editable y del DTO.

**3. `MINIFORMEST.categoria`.** La tabla tiene `ID_MINIFORMEST` y `ESTADO`, nada más. Tu
código usa `solicitud.estado.categoria !== 'IMPLANTACION'` para filtrar la lista, así que o
la deriva el backend, o la columna existe sólo en tu DDL. Queda declarada porque la usás.

**4. `fetchSolNImplChecklistTemplPorId(id)`.** No puede recibir "el id de la plantilla":
una plantilla es el **conjunto** de filas que comparten `NOMBRE + ID_TIPO_ARQUITECTURA`,
ordenadas por `ORDEN`, y la tabla no tiene id propio. Lo más probable es que reciba
`ID_TIPO_ARQUITECTURA` y devuelva todas las filas de esa arquitectura, que el front
agruparía por nombre. Hay que aclararlo antes de prender las plantillas.

Ojo también con una contradicción que ya tenías: `usePanelImplantacion` hace
`esAmbienteProduccion(actual.ambiente)` (ambiente como string) y el hook del formulario hace
`impl.ambiente.nombre` (ambiente como objeto). Los dos no pueden tener razón. El port va con
la versión del hook.

## Lo que arreglé de paso (no eran errores de tipo, eran bugs)

1. **`pasosDe('actualizar')` no incluía `elegir-solicitud`.** Devolvía la misma lista que
   `'crear'`, así que "Actualizar" arrancaba en un registro vacío y **no había manera de
   elegir qué solicitud tocar**.

2. **El stepper salía sin nombres en "actualizar".** `ETIQUETAS.actualizar` nombraba pasos
   que esa acción no produce (`catalogo`, `datos-proyecto`, `componentes`), así que
   `etiquetaPaso()` devolvía `""` para todos. Ahora hay **una** etiqueta por paso.

3. **`pasosDe` prometía pasos sin pantalla.** Devolvía `'implantacion'` y
   `'aviso-versiones'`, y el `switch` de la pantalla no los maneja: dos slides en blanco y
   dos números en el stepper imposibles de completar. Siguen en el tipo `PasoCadena`, con
   etiqueta, pero fuera de las listas hasta que exista la pantalla.

4. **El flujo corto no podía enviar nada.** Cuando el ambiente no lleva paneles, `pruebas`
   es el último paso, pero su pie decía `hayPasoSiguiente` fijo en `true` y no había
   `BotonesEnvio` en esa rama. Ahora el envío está ahí.

5. **"Continuar con el checklist" estaba gateado por `llevaPaneles`.** El checklist existe
   en todos los ambientes (lo que sólo tiene producción es documentación y Vo.Bo.), así que
   después de crear en Desarrollo no se podía seguir.

6. **`CampoRegistroSol` pedía `actualizarComponente` y la pantalla pasaba
   `onCambiarComponente`.** Un prop obligatorio faltante y uno desconocido, en el mismo
   renglón. Ahora se llama `onCambiarComponente` en los dos lados, y `componentesCompletos`
   dejó de ser prop: se calcula adentro con `componenteValido()`, el mismo criterio que usa
   el hook.

7. **Dos `Alert` para el mismo error.** `consultarMutation` y `actualizarCargaMutation` son
   la misma mutación en producción (un solo GET con componentes). Quedó un Alert; los dos
   nombres siguen exportados como alias para que el JSX se siga leyendo por acción.

8. **Los filtros de la lista.** `filtroEstadoId` y `filtroSistemaId` guardaban el **nombre**
   y `filtroAmbienteId` el **id**, los tres llamándose `...Id`. Ahora los tres guardan id:
   el de ambiente tenía que ganar porque además decide cuántos pasos tiene el flujo.

---

## Lo que quedó sin hacer, y por qué

Nada de esto es un `as any` escondido: están marcados con `👀` en el código.

### Documento y aviso de versiones no se envían

`enviarVerificacion()` sí manda checklist y pruebas de verdad (`crearImplChecklistPorId`,
`crearSolNImplantacionPruebas`). Documento y aviso no.

Las dos tablas son 1:1 con la solicitud (`ID_IMPLANTACION` NOT NULL **UNIQUE**), así que la
fila queda determinada por la solicitud — por eso los endpoints son PUT. Lo que no está
claro es **qué id esperan**: si `/solicitudesNImplDocumento/{id}` quiere
`ID_IMPLANTACION_DOCUMENTO` (la PK de la fila) y le mando `ID_IMPLANTACION`, piso el
documento de **otra** solicitud y sin ningún error. Callarse pierde un dato; acertar mal
corrompe otro, así que no lo adivino.

Para prenderlo: confirmar si ese `{id}` es el de la fila o el de la implantación, y si es el
de la fila, leerla primero con `consultarSolNImplantacionDocumento`. Los datos ya están
juntados en ese punto del hook.

**Consecuencia práctica:** el Vo.Bo. nunca va a marcar documentación.

### Plantillas de checklist, apagadas

`client.ts` sólo tiene `fetchSolNImplChecklistTemplPorId` (UNA plantilla por id). Faltan el
listado y el guardado. El hook devuelve el contrato completo con `noDisponible` lleno: el
bloque se dibuja, sale apagado **con el motivo a la vista**, y el día que existan los
endpoints se cambia sólo ese objeto del hook — ni el tipo ni el componente.

### `voBoId` = id de la implantación

Asumí que `/solicitudesImplVOBO/{id}` recibe el id de la implantación. En tu hook `voBoId`
era un estado que nadie seteaba nunca, así que no tenía de dónde deducirlo. Si es el id de
la fila de IMPL_VOBO, es un renglón: las dos llamadas a `setVoBoId(...)` en el hook.

### Clonar

No hay endpoint de clonado, así que lo armé **en el front**: es el mismo GET con
componentes, y el resultado entra al formulario **sin ids** (ni el de la solicitud ni los de
sus componentes), así el POST que sigue crea una nueva en vez de pisar la original. La fecha
real no se clona.

---

## Lo que tu proyecto ya tiene que tener

Todo esto lo usabas ya, pero por si acaso:

- **UI:** `alert`, `button`, `card`, `carousel`, `checkbox`, `chevron-stepper`, `field`,
  `input`, `native-select`, `progress`, `resizable`, `spinner`, `textarea`.
- **CSS:** `--alerta` y `--alerta-texto` (el ámbar de "falta esto"), `--paleta-1..4` (los
  colores del stepper), y las dos alturas del wizard: `--alto-pasos-wizard` y
  `--alto-wizard-escritorio`.
- `@/lib/utils` (`cn`), `@/hooks/useMediaQuery` (va en esta carpeta).

---

## Si algo no compila del otro lado

Mandame el error con el archivo y la línea. Por cómo quedó armado, casi seguro es un campo
de `api/types.ts` distinto al que asumí, y se arregla en un solo lugar.


---

## Addendum: el back se adapto al contrato (no al reves)

Este documento se escribio cuando el front ya hablaba el contrato de produccion y el EAR
seguia hablando el suyo, lo que daba 404 en todo. Se resolvio moviendo el BACKEND:

- `contextRoot` del EAR: `/SistemaMatriculas` -> `/proyecto-debut-des`, y los cuatro sitios del
  front que lo tienen escrito (`vite.config.ts` base y proxy, `router.tsx` basepath,
  `client.ts` API_BASE) ya coinciden. El proxy de `npm run dev` vuelve a funcionar.
- Todos los paths pasan a `/api/v2/...` con los nombres de produccion.
- Los DTO de respuesta dejaron de aplanarse a texto: los catalogos salen anidados.
- Las fechas viajan en `dd/MM/yyyy HH:mm:ss` (`@JsonbDateFormat`), no en ISO.

Lo que este documento dejaba como "a confirmar con proyectoDebut" quedo resuelto asi:

| Duda | Resolucion |
|---|---|
| `CatEstadoDto.categoria` | NO existe y nadie la lee. El unico "uso" era un comentario mio. Salio del contrato. |
| `SolNImplantacionDto.etapa` | Ningun componente lo lee y no hay columna. Salio del contrato. |
| La etapa del checklist | SI se usa y es obligatoria. Volvio `CAT_ETAPA_IMPLANTACION` como catalogo pelado + la FK en `IMPL_CHECKLIST`. |
| `fechaImplantacionPlaneada` vs `PLANTEADA` | El DTO dice "Planeada" (lo que manda el front) y el mapper traduce al nombre de la columna. |
| El `{id}` del VoBo | Es el de la SOLICITUD (el front pone `data.implantacion.idImplantacion`), por eso el PUT es upsert. |
| El `{id}` de documento/aviso | Sigue sin resolverse, porque el front no llama a esos dos paneles. Ver la nota en sus Controllers antes de conectarlos. |
