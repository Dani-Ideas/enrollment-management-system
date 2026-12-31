// 🗄️ CONTRATO DEL API, AJUSTADO A LA BASE DE DATOS -- archivo de REFERENCIA, no se copia.
//
// Cada interfaz lleva arriba el DDL de su tabla: columna, tipo, largo y si acepta null.
// Eso sale de las entidades JPA calcadas del DDL real (SOL_N_IMPLANTACION, IMPL_*,
// MINIFORM*, CAT_*), no de suposiciones.
//
// Dos reglas que explican casi todas las diferencias con lo que habia antes:
//
//   1. Una tabla con la columna NOT NULL => el campo del DTO NO lleva `| null`. Y al
//      reves: la unica columna nullable de IMPL_CHECKLIST es COMENTARIO, asi que es el
//      unico campo de esa fila que puede venir null.
//   2. VARCHAR(n) => el input tiene que tener maxLength n. En Oracle `''` ES NULL, asi que
//      un string vacio en una columna NOT NULL no se guarda como "" : revienta el insert.
//      Por eso los campos de texto NOT NULL son obligatorios en la pantalla, no "opcionales".
//
// Los NOMBRES de campo son los que ya usa tu backend (componente/ubicacion/…), no los de
// la columna: un DTO puede renombrar y el tuyo lo hace. La columna a la que cae cada uno
// esta en el comentario, para que se pueda verificar de un lado y del otro.

// =============================================================================
// 📚 CATALOGOS
// =============================================================================

// MINIFORMEST
//   ID_MINIFORMEST  PK, secuencia MINIFORMEST_SEQ
//   ESTADO          VARCHAR(100)  NOT NULL
//
export interface CatEstadoDto {
  idEstado: number // ID_MINIFORMEST
  estado: string // ESTADO VARCHAR(100)
}

// MINIFORMSIS
//   ID_MINIFORMSIS  PK
//   NOMBRE          VARCHAR(255)  NOT NULL
export interface CatSistemaDto {
  idSistema: number // ID_MINIFORMSIS
  nombre: string // NOMBRE VARCHAR(255)
}

// MINIFORMAMB
//   ID_MINIFORMAMB  PK
//   NOMBRE          VARCHAR(255)  NOT NULL
export interface CatAmbienteDto {
  id: number // ID_MINIFORMAMB -- el unico catalogo cuya PK se expone como `id`
  nombre: string // NOMBRE VARCHAR(255)
}

// MINIFORMRESP
//   ID_MINIFORMRESP  PK
//   NOMBRE_LARGO     VARCHAR(255)  NOT NULL
//   CORREO           VARCHAR(255)  NULL
//   ID_TIPO_ROL      NUMBER        NULL  (1 = jefe, 2 = empleado)
//   ACTIVO           BOOLEAN       NULL
//
// Los tres ultimos son NULLABLE en la base (ver MiniFormRespEty: una columna nueva NOT NULL
// sobre una tabla con filas rompe todo insert posterior), asi que aca van como opcionales y
// cada regla que los usa decide que hacer con el null. Ninguno se declara obligatorio: este
// archivo describe lo que LLEGA, no lo que nos gustaria que llegara.
export interface CatResponsableDto {
  idResponsable: number // ID_MINIFORMRESP
  nombreLargo: string // NOMBRE_LARGO VARCHAR(255)
  // 📧 A donde se le avisa la implantacion. El que resuelve destinatarios es el
  // backend (NotificacionImplantacionServiceImpl); aca llega solo para poder mostrarlo.
  correo?: string | null // CORREO VARCHAR(255)
  // 👔 1 = jefe, 2 = empleado. Lo usa filtrarJefes() en
  // components/Sol-Implantacion-Form/types.ts: solo un jefe puede ser Responsable de
  // Proyecto. Si llega en null el filtro se apaga solo.
  idTipoRol?: number | null // ID_TIPO_ROL
  // ✅ Si la persona sigue vigente. Un null es "nunca se dijo" y cuenta como activo.
  activo?: boolean | null // ACTIVO
}

// CAT_TIPO_PRUEBA
//   ID_TIPO_PRUEBA  PK
//   NOMBRE          VARCHAR(100)  NOT NULL
export interface CatTipoPruebaDto {
  id: number // ID_TIPO_PRUEBA
  nombre: string // NOMBRE VARCHAR(100)
}

// CAT_TIPO_ARQUITECTURA
//   ID_TIPO_ARQUITECTURA  PK
//   NOMBRE                VARCHAR(100)  NOT NULL
//
// Es por lo que se agrupa una plantilla de checklist.
export interface CatTipoArquitecturaDto {
  id: number // ID_TIPO_ARQUITECTURA
  nombre: string // NOMBRE VARCHAR(100)
}

// 👀 CAT_ETAPA_IMPLANTACION: en el DDL de referencia esta tabla NO existe -- modelaba una
// cadena Primaria/Secundaria/Universidad que el producto no usa, y se elimino junto con las
// columnas ID_ETAPA_* de SOL_N_IMPLANTACION, IMPL_CHECKLIST e IMPL_CHECKLIST_TEMPLATE.
//
// Tu base SI la tiene todavia (`lstCatEtapaImplantacion` llega en los catalogos y tu
// checklist manda `idEtapaImplantacion`), asi que queda declarada. Hay que confirmar UNA
// cosa: si IMPL_CHECKLIST.ID_ETAPA_IMPLANTACION sigue siendo NOT NULL, el select de etapa
// del checklist es obligatorio (asi esta puesto); si la columna ya no esta, se saca el
// campo de la fila editable y del DTO.
export interface CatEtapaImplantacionDto {
  id: number
  nombre: string
}

// GET /v2/catalogos -- los seis catalogos en una sola peticion.
export interface CatalogosGeneralesDto {
  lstCatEstado: CatEstadoDto[]
  lstCatSistema: CatSistemaDto[]
  lstCatResponsable: CatResponsableDto[]
  lstCatAmbiente: CatAmbienteDto[]
  lstCatTipoPrueba: CatTipoPruebaDto[]
  lstCatTipoArquitectura: CatTipoArquitecturaDto[]
  lstCatEtapaImplantacion: CatEtapaImplantacionDto[]
  // CAT_DOCUMENTO: el catálogo de documentos esperados en una importación.
  //
  // ⚠️ Sale de CatalogoImplantacionCacheImpl, que carga UNA sola vez al arrancar: un
  //    documento agregado después no aparece hasta el próximo redespliegue. Es el
  //    comportamiento de todos los catálogos de este bundle, no algo propio de éste.
  lstCatDocumento: CatDocumentoDto[]
  // Estas dos no las usa el wizard; quedan porque client.ts las importa.
  lstCatComponente: CatComponenteDto[]
  lstCatTipoSistemaUso: CatTipoSistemaUsoDto[]
}

export interface CatComponenteDto {
  id: number
  nombre: string
}
export interface CatTipoSistemaUsoDto {
  id: number
  nombre: string
}

// =============================================================================
// 📄 SOL_N_IMPLANTACION -- la solicitud
// =============================================================================
//
// SOL_N_IMPLANTACION
//   ID_IMPLANTACION                PK, secuencia SOL_N_IMPLANTACION_SEQ
//   ID_SOLICITUD_ANTERIOR          FK -> SOL_N_IMPLANTACION   NULL, UNIQUE
//   ID_MINIFORMEST                 FK -> MINIFORMEST          NOT NULL
//   ID_MINIFORMSIS                 FK -> MINIFORMSIS          NOT NULL
//   ID_MINIFORMRESP_PROYECTO       FK -> MINIFORMRESP         NOT NULL
//   ID_MINIFORMRESP_DESARROLLO     FK -> MINIFORMRESP         NOT NULL
//   ID_MINIFORMRESP_IMPLANTACION   FK -> MINIFORMRESP         NOT NULL
//   ID_MINIFORMAMB                 FK -> MINIFORMAMB          NOT NULL
//   PROYECTO                       VARCHAR(255)               NOT NULL
//   VERSION                        VARCHAR(50)                NOT NULL
//   DESCRIPCION                    CLOB                       NULL
//   FECHA_IMPLANTACION_PLANTEADA   TIMESTAMP                  NOT NULL
//   FECHA_IMPLANTACION_REAL        TIMESTAMP                  NULL
//
// ID_SOLICITUD_ANTERIOR es UNIQUE: una solicitud puede ser la anterior de UNA sola. No hay
// cadena ni orden que validar, solo que la referencia exista.

// Forma de SALIDA: los catalogos vienen ANIDADOS (objeto), no aplanados a texto.
export interface SolNImplantacionDto {
  idImplantacion: number // ID_IMPLANTACION
  estado: CatEstadoDto // ID_MINIFORMEST
  sistema: CatSistemaDto // ID_MINIFORMSIS
  responsableProyecto: CatResponsableDto // ID_MINIFORMRESP_PROYECTO
  responsableDesarrollo: CatResponsableDto // ID_MINIFORMRESP_DESARROLLO
  responsableImplantacion: CatResponsableDto // ID_MINIFORMRESP_IMPLANTACION
  ambiente: CatAmbienteDto // ID_MINIFORMAMB
  proyecto: string // PROYECTO VARCHAR(255)
  version: string // VERSION VARCHAR(50)
  descripcion: string | null // DESCRIPCION CLOB NULL
  // ⚠️ La columna es FECHA_IMPLANTACION_PLANTEADA ("planTEada"). Tu codigo lee y escribe
  // `fechaImplantacionPlaneada` ("plaNEada"). Si el DTO del backend tambien dice
  // "Planeada", esto esta bien y es solo un nombre distinto al de la columna. Si dice
  // "Planteada", el campo que mandas se ignora y el insert muere por NOT NULL sin decir
  // por que. Es el error mas silencioso de toda la lista: conviene mirarlo primero.
  fechaImplantacionPlaneada: string | null // FECHA_IMPLANTACION_PLANTEADA
  fechaImplantacionReal: string | null // FECHA_IMPLANTACION_REAL NULL
  // Aca estaba declarado `etapa: CatEtapaImplantacionDto | null`. Se quito: ningun
  // componente lee `solicitud.etapa` (solo lo citaba un `Omit<..., 'etapa' | ...>`, que no
  // prueba nada porque en TypeScript `Omit<T, K>` no exige que K sea clave de T), y
  // SOL_N_IMPLANTACION no tiene columna ID_ETAPA_IMPLANTACION.
  //
  // La etapa que SI se usa es la de cada fila de checklist (`idEtapaImplantacion` en
  // SolNImplantacionChecklistRequestDto), que es otra cosa: va en IMPL_CHECKLIST.
}

// Forma de ENTRADA: ids planos. Todos los que la tabla tiene NOT NULL son obligatorios.
export interface SolNImplantacionRequestDto {
  idImplantacion: number // 0 al crear; el id real al actualizar
  idEstado: number // NOT NULL
  idSistema: number // NOT NULL
  idResponsableProyecto: number // NOT NULL
  idResponsableDesarrollo: number // NOT NULL
  idResponsableImplantacion: number // NOT NULL
  idAmbiente: number // NOT NULL
  proyecto: string // VARCHAR(255) NOT NULL
  version: string // VARCHAR(50)  NOT NULL
  descripcion: string | null // CLOB NULL -- la columna la acepta; la pantalla la pide igual
  fechaImplantacionPlaneada: string // NOT NULL -- ver la advertencia de arriba
  fechaImplantacionReal: string | null // NULL
}

// =============================================================================
// 🧩 IMPL_COMPONENTE
// =============================================================================
//
// IMPL_COMPONENTE
//   ID_IMPLANTACION_COMPONENTE  PK, secuencia IMPL_COMPONENTE_SEQ
//   ID_IMPLANTACION             FK -> SOL_N_IMPLANTACION
//   NOMBRE                      VARCHAR(100)  NOT NULL
//   VERSION                     VARCHAR(100)  NOT NULL
//   DESCRIPCION                 VARCHAR(100)  NOT NULL
//
// Las tres columnas de texto son NOT NULL. Tu DTO las expone con otros nombres:
//
//   componente  ->  NOMBRE
//   version     ->  VERSION
//   ubicacion   ->  DESCRIPCION
//
// ⚠️ Por eso `ubicacion` dejo de ser "opcional" en la pantalla: la columna no acepta null,
// y en Oracle un '' tampoco. Antes el label decia "(opcional)" y la validacion la
// ignoraba, asi que se podia llegar al POST con la columna vacia.
export interface SolNImplantacionComponenteDto {
  id: number // ID_IMPLANTACION_COMPONENTE
  componente: string // NOMBRE      VARCHAR(100) NOT NULL
  version: string // VERSION     VARCHAR(100) NOT NULL
  ubicacion: string // DESCRIPCION VARCHAR(100) NOT NULL
}

export interface SolNImplantacionComponenteRequestDto {
  id: number | null // null = fila nueva (la secuencia pone el id)
  componente: string // NOMBRE      VARCHAR(100) NOT NULL
  version: string // VERSION     VARCHAR(100) NOT NULL
  ubicacion: string // DESCRIPCION VARCHAR(100) NOT NULL
}

// La solicitud dueña la decide el servidor (la URL del PUT, o la recien creada en el POST),
// por eso el componente no manda ningun id de padre.
export interface SolNImplantacionConComponentesDto {
  implantacion: SolNImplantacionDto
  componentes: SolNImplantacionComponenteDto[]
}
export interface SolNImplantacionConComponentesRequestDto {
  implantacion: SolNImplantacionRequestDto
  componentes: SolNImplantacionComponenteRequestDto[]
}

// =============================================================================
// ☑️ IMPL_CHECKLIST
// =============================================================================
//
// IMPL_CHECKLIST
//   ID_IMPLANTACION_CHECKLIST  PK, secuencia IMPL_CHECKLIST_SEQ
//   ID_IMPLANTACION            FK -> SOL_N_IMPLANTACION  NOT NULL
//   ID_MINIFORMEST             FK -> MINIFORMEST         NOT NULL
//   ID_MINIFORMRESP            FK -> MINIFORMRESP        NOT NULL
//   SECCION                    VARCHAR(100)              NOT NULL
//   ACTIVIDAD                  VARCHAR(100)              NOT NULL
//   DESCRIPCION                VARCHAR(100)              NOT NULL
//   CONEXION                   VARCHAR(100)              NOT NULL
//   COMENTARIO                 VARCHAR(100)              NULL   <- la UNICA nullable
//
// 👀 Tu version tiene ademas ID_ETAPA_IMPLANTACION (ver CatEtapaImplantacionDto).
//
// ⚠️ Cuatro columnas NOT NULL, no dos: antes la validacion solo exigia SECCION y ACTIVIDAD,
// asi que una fila con descripcion o conexion vacia pasaba el filtro y moria en el insert.
export interface SolNImplantacionChecklistDto {
  id: number // ID_IMPLANTACION_CHECKLIST
  // ❗ El nombre dice `id` pero NO es un numero: produccion anida la solicitud COMPLETA en
  //    cada fila del checklist. Era `idImplantacion: number`, que no es lo que llega.
  idImplantacion: SolNImplantacionDto // ID_IMPLANTACION    NOT NULL
  idEtapaImplantacion: CatEtapaImplantacionDto // ID_ETAPA_IMPLANTACION
  idEstado: CatEstadoDto // ID_MINIFORMEST     NOT NULL
  idResponsable: CatResponsableDto // ID_MINIFORMRESP    NOT NULL
  seccion: string // SECCION     VARCHAR(100) NOT NULL
  actividad: string // ACTIVIDAD   VARCHAR(100) NOT NULL
  descripcion: string // DESCRIPCION VARCHAR(100) NOT NULL
  conexion: string // CONEXION    VARCHAR(100) NOT NULL
  comentario: string | null // COMENTARIO  VARCHAR(100) NULL
}

export interface SolNImplantacionChecklistRequestDto {
  idImplantacion: number
  idEtapaImplantacion: CatEtapaImplantacionDto
  idEstado: CatEstadoDto
  idResponsable: CatResponsableDto
  seccion: string
  actividad: string
  descripcion: string
  conexion: string
  comentario: string
  id?: number // para las actualizaciones
}

// =============================================================================
// 🧪 IMPL_PRUEBAS
// =============================================================================
//
// IMPL_PRUEBAS
//   ID_IMPLANTACION         PK + FK -> SOL_N_IMPLANTACION  NOT NULL  ┐ PK COMPUESTA
//   ID_TIPO_PRUEBA          PK + FK -> CAT_TIPO_PRUEBA     NOT NULL  ┘
//   ID_MINIFORMEST          FK -> MINIFORMEST              NOT NULL
//   RUTA                    VARCHAR(100)                   NOT NULL
//   ALCANCE                 VARCHAR(100)                   NOT NULL
//   RESULTADO               VARCHAR(100)                   NOT NULL
//   COMENTARIO              VARCHAR(100)                   NOT NULL
//
// 🔑 NO HAY COLUMNA SUSTITUTA. La clave primaria es la pareja, y punto: una solicitud tiene
//    como mucho una fila por tipo de prueba, y esa pareja ES la fila.
//
//    Este repo modelaba un ID_IMPLANTACION_PRUEBA con su secuencia IMPL_PRUEBAS_SEQ y la
//    pareja como UNIQUE (UK_IMPL_PRUEBAS_IMPL_TIPO). Funcionaba, pero mentia sobre la forma
//    de la tabla, y de ahi salian un PUT /{id} contra un id inexistente y toda la
//    contabilidad de ids que el front llevaba fila por fila. Ver
//    DOCUMENTATION/migracion-pk-compuesta-pruebas.sql.
//
// ⚠️ Dos cosas que la pantalla no respetaba:
//
//   - COMENTARIO es NOT NULL (al contrario que en el checklist). Antes era un campo
//     cualquiera que se podia dejar en blanco.
//   - La CLAVE PRIMARIA es la pareja (ID_IMPLANTACION, ID_TIPO_PRUEBA): una solicitud no
//     puede tener DOS filas del mismo tipo de prueba, porque serian la misma fila. Antes
//     esto estaba modelado como un UNIQUE sobre una PK sustituta, y la segunda fila del
//     mismo tipo moria con violacion de constraint a mitad del envio. Hoy no muere: la
//     segunda PISA a la primera en silencio, que es peor. Por eso tiposPruebaRepetidos()
//     sigue avisando antes de mandar nada.
export interface SolNImplantacionPruebasDto {
  // ❗ SIN `id`. IMPL_PRUEBAS no tiene PK sustituta: su clave primaria es la pareja
  //    (idImplantacion, idTipoPrueba), y los dos campos estan justo abajo. El
  //    `id: number // ID_IMPLANTACION_PRUEBA` que habia aca era una columna que la tabla
  //    real no tiene.
  //
  // ⚠️ LOS TRES NOMBRES NO LLEVAN PREFIJO `id` ACA, al reves que en el checklist, y
  //    `implantacion` es el objeto entero. Es asi en produccion; la asimetria no es nuestra.
  implantacion: SolNImplantacionDto // ID_IMPLANTACION PK + FK, NOT NULL
  prueba: CatTipoPruebaDto // ID_TIPO_PRUEBA  PK + FK, NOT NULL
  estado: CatEstadoDto // ID_MINIFORMEST  NOT NULL
  ruta: string // RUTA       VARCHAR(100) NOT NULL
  alcance: string // ALCANCE    VARCHAR(100) NOT NULL
  resultado: string // RESULTADO  VARCHAR(100) NOT NULL
  comentario: string // COMENTARIO VARCHAR(100) NOT NULL
}

// En el request los dos catalogos van como ID plano, no como objeto (al contrario que en el
// checklist). Es la asimetria que obligaba al `null as any` de IMPLANTACION_VACIO.
export interface SolNImplantacionPruebasRequestDto {
  idImplantacion: number
  idTipoPrueba: number
  idEstado: number
  ruta: string
  alcance: string
  resultado: string
  comentario: string
}

// Cuerpo de POST /v2/solicitudesNImplPruebas/consultar/
export interface SolNImplantacionPruebasRequestIdDto {
  idImplantacion: number
}

// =============================================================================
// 📑 IMPL_DOCUMENTO  (1:1 con la solicitud)
// =============================================================================
//
// IMPL_DOCUMENTO
//   ID_IMPLANTACION_DOCUMENTO  PK **y** FK -> SOL_N_IMPLANTACION (una sola columna)
//   COMPLETO                   BOOLEAN                   NOT NULL  default false
//   COMENTARIO                 VARCHAR(100)              NOT NULL
//
// ⭐ La PK es TAMBIÉN la FK: hay a lo sumo UNA fila por solicitud sin ningún UNIQUE aparte,
// y el id de la fila ES el id de la solicitud. Por eso el endpoint es un PUT y no un POST.
export interface SolNImplantacionDocumentoDto {
  // ❗ snake_case, la UNICA de todo el contrato. No es un error de transcripcion: es la
  //    clave que manda produccion. Era `id`, que llegaba undefined.
  id_implantacion: number // ID_IMPLANTACION_DOCUMENTO = el id de la solicitud
  completo: boolean // COMPLETO   NOT NULL
  comentario: string // COMENTARIO VARCHAR(100) NOT NULL
}

// =============================================================================
// 📣 IMPL_AVISO_VERSIONES  (1:1 con la solicitud)
// =============================================================================
//
// IMPL_AVISO_VERSIONES
//   ID_IMPLANTACION_AVISO_VERSIONES  PK **y** FK -> SOL_N_IMPLANTACION (una sola columna)
//   REPORTE                          VARCHAR(100)              NOT NULL
//
// ⭐ La PK es TAMBIÉN la FK, igual que en IMPL_DOCUMENTO: el id de la fila ES el id de la
// solicitud.
export interface SolNImplantacionAvisoVersionesDto {
  id: number // ID_IMPLANTACION_AVISO_VERSIONES = el id de la solicitud
  reporte: string // REPORTE VARCHAR(100) NOT NULL
}

// El PUT no lleva la URL del id: lo manda en el cuerpo.
export interface SolNImplantacionAvisoVersionesUpdateDto {
  id: number
  reporte: string
}

// =============================================================================
// ✅ IMPL_VOBO  (1:1 con la solicitud)
// =============================================================================
//
// IMPL_VOBO
//   ID_IMPLANTACION_VOBO  PK **y** FK -> SOL_N_IMPLANTACION (una sola columna)
//   PRUEBAS               BOOLEAN  NOT NULL  default false
//   CHECKLIST             BOOLEAN  NOT NULL  default false
//   DOCUMENTACION         BOOLEAN  NOT NULL  default false
//
// ⭐ La PK es TAMBIÉN la FK: el id de la fila ES el id de la solicitud.
//
// ❗ LA TABLA ES ESTO Y NADA MÁS: el id y tres booleanos. No hay columna de estado. Hubo un
// `estado` (MINIFORMEST con id >= 400: "sin revisar"/"en revisión"/"aprobado"/
// "desaprobado") que era invención de la imitación; ese tramo del catálogo no existe. No
// reintroducirlo.
//
// Las tres banderas las calcula el SERVIDOR cuando se guarda un panel; no se aceptan del
// cliente. La pantalla las lee y nada más.
export interface SolNImplantacionVOBODto {
  id: number // ID_IMPLANTACION_VOBO = el id de la solicitud
  pruebas: boolean // PRUEBAS       NOT NULL
  checklist: boolean // CHECKLIST     NOT NULL
  documentacion: boolean // DOCUMENTACION NOT NULL
}
export interface SolNImplantacionVOBORequestDto {
  id: number
  pruebas: boolean
  checklist: boolean
  documentacion: boolean
}

// =============================================================================
// ✅ 🪓 SOL_N_IMPLANTACION_RESULTADO (/v2/solicitudesImplResultado)
// =============================================================================
//
// El historial de cambios de estado de la implantacion. Antes estos dos tipos eran un
// `resultado: string` inventado para que client.ts compilara; la tabla real tiene DOS
// columnas, `estado` y `comentario`, y no tiene ninguna que se llame resultado.
//
// ❗ La RESPUESTA anida el catalogo bajo `idEstado`, igual que el resto del contrato; el
//    REQUEST manda ese mismo nombre pero como numero pelado. Antes la respuesta devolvia
//    `estado` en texto congelado: se cambio a FK, asi que renombrar el catalogo ahora
//    tambien reescribe el historial.
//
// El estado VIGENTE no se lee de aca sino de SolNImplantacionDto.estado: esta lista es
// solo el log que va debajo del combo.
export interface SolNImplantacionResultadoDto {
  id: number
  idImplantacion: number
  idEstado: CatEstadoDto // FK a MINIFORMEST, anidada igual que en el resto del contrato
  comentario: string // COMENTARIO VARCHAR(100)
  fechaRegistro: string // dd/MM/yyyy HH:mm:ss
}
export interface SolNImplantacionResultadoRequestDto {
  idImplantacion: number
  idEstado: CatEstadoDto // el objeto entero, como en el checklist; el back lee solo la PK
  comentario: string
}

// =============================================================================
// 📋 SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE
// =============================================================================
//
// SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE
//   ID_CHECKLIST_TEMPLANTE  PK (con ORDEN)   <- el typo es de alla
//   ORDEN                 INTEGER       NOT NULL, PK
//   ID_ETAPA_IMPLANTACION FK -> CAT_ETAPA_IMPLANTACION  NOT NULL
//   SECCION               VARCHAR(100)  NOT NULL
//   ACTIVIDAD             VARCHAR(100)  NOT NULL
//   DESCRIPCION           VARCHAR(100)  NOT NULL
//   CONEXION              VARCHAR(100)  NOT NULL
//   COMENTARIO            VARCHAR(100)  NOT NULL   <- sin validacion, pero NOT NULL
//
// ⭐ ES EL DDL REAL. Esta tabla tuvo dos formas inventadas antes: PK compuesta
//    (ORDEN, NOMBRE, ID_TIPO_ARQUITECTURA), y despues un id propio simple con el nombre
//    IMPL_CHECKLIST_TEMPLATE. Ninguna existia.
//
// ❗ COMENTARIO es NOT NULL alla: mandar null revienta contra la base en vez de dar 400.
//    El back lo normaliza a "" al guardar.
//
// La IDENTIDAD de una fila es (id, orden), la PK entera. Por eso `obtenerPorId` alla recibe
// los dos, y `fetchSolNImplChecklistTemplPorId(id)` -- que pega a /{id}, con el id solo --
// devuelve la LISTA de filas que comparten ese id.
//
// Para la pantalla, una PLANTILLA es el conjunto de filas de una misma etapa, ordenadas por
// ORDEN: eso es lo que arma el agregado de abajo.

// ⭐ La forma EXACTA de proyectoDebut.
export interface SolRImplantacionChecklistTemplateDto {
  // ids
  id: number // ID_CHECKLIST_TEMPLANTE
  orden: number // ORDEN

  // fk
  idEtapaImplantacion: number // ID_ETAPA_IMPLANTACION

  seccion: string // SECCION     VARCHAR(100) NOT NULL
  actividad: string // ACTIVIDAD   VARCHAR(100) NOT NULL
  descripcion: string // DESCRIPCION VARCHAR(100) NOT NULL
  conexion: string // CONEXION    VARCHAR(100) NOT NULL
  comentario: string // COMENTARIO  VARCHAR(100) NULL
}

// Mismo tipo con el nombre que ya usaba este repo, para no tocar lo que lo importa.
export type SolRImplantacionChecklistTemplateFilaDto =
  SolRImplantacionChecklistTemplateDto

// 📋 El AGREGADO. No existe en proyectoDebut: lo agrega el listado de este backend para que
// la pantalla pueda ofrecer "la plantilla de la etapa X" sin traer todo y reagrupar.
export interface SolRImplantacionChecklistTemplateAgrupadaDto {
  idEtapaImplantacion: number
  etapaImplantacion: string
  filas: SolRImplantacionChecklistTemplateDto[]
}

// El alta: la etapa y las filas. El `orden` y el `id` los pone el backend, así que la fila
// del request no los lleva.
export interface SolRImplantacionChecklistTemplateFilaRequestDto {
  seccion: string
  actividad: string
  descripcion: string
  conexion: string
  // Cadena vacia, nunca null: COMENTARIO es NOT NULL en la tabla real.
  comentario: string
}

export interface SolRImplantacionChecklistTemplateRequestDto {
  idEtapaImplantacion: number
  filas: SolRImplantacionChecklistTemplateFilaRequestDto[]
}

// =============================================================================
// 🧾 LECTURA DE LA VERIFICACION -- GET /api/v2/solicitudesImplVerificacion/{id}
// =============================================================================
//
// Espejo de ImplantacionVerificacionDto del backend (back/.../dinamicas/dto/). Si allá
// cambia un campo, cambia acá.
//
// ❗ ACÁ ESTABAN LOS TIPOS DEL ENVÍO AGREGADO y ya no están:
//    SolNImplantacionVerificacionRequestDto con sus dos filas sin idImplantacion
//    (SolNImplantacionChecklistFilaRequestDto, SolNImplantacionPruebasFilaRequestDto).
//    Se fueron con el POST/PUT agregado: cada paso se guarda contra la ruta de su panel y
//    esas filas SÍ llevan su idImplantacion, así que alcanzan los *RequestDto por panel.
//    El GET es lo único que queda, porque no tiene reemplazo -- el GET de cada panel es por
//    id de FILA, no por solicitud.

// ❗ ESTOS DOS YA NO SE USAN PARA GUARDAR. Quedan declarados porque son la forma del
//    cuerpo sin id, pero los dos paneles 1:1 se guardan con los *UpdateDto de abajo, que
//    llevan el id ADENTRO -- que es como lo manda producción. Ver actualizarDocumento() y
//    actualizarAvisoVersiones() en client.ts.
export interface SolNImplantacionDocumentoRequestDto {
  completo: boolean
  comentario: string // VARCHAR(100) NOT NULL
}

export interface SolNImplantacionAvisoVersionesRequestDto {
  reporte: string // VARCHAR(100) NOT NULL
}

// ⭐ EL CUERPO DEL PUT DE DOCUMENTO, con el id de la SOLICITUD adentro.
//
// Espeja a SolNImplantacionAvisoVersionesUpdateDto, que ya existía y es el de producción.
// `id` es el de la solicitud y no el de una fila de documento: IMPL_DOCUMENTO comparte su
// PK con SOL_N_IMPLANTACION, así que son el mismo número.
export interface SolNImplantacionDocumentoUpdateDto {
  id: number
  completo: boolean
  comentario: string // VARCHAR(100) NOT NULL
}

// La respuesta del GET: el estado completo de la verificación de una solicitud.
export interface SolNImplantacionVerificacionDto {
  idImplantacion: number
  checklist: SolNImplantacionChecklistDto[]
  pruebas: SolNImplantacionPruebasDto[]
  documento: SolNImplantacionDocumentoDto | null
  avisoVersiones: SolNImplantacionAvisoVersionesDto | null
  voBo: SolNImplantacionVOBODto | null
  // 🐯 📄 La grilla importada desde Word (SOL_R_IMPLANTACION_DOCUMENTO).
  //
  // Siempre es el total de la solicitud. No confundir con `documento`, que es el panel 1:1
  // IMPL_DOCUMENTO (el `completo` + `comentario`).
  //
  // useSolImplantacionForm la siembra en la caché bajo ['documentosImportados', id], así
  // que useImportacionDocumentos la encuentra sin pedirla de nuevo.
  // ⚠️ OPCIONAL: produccion NO manda este campo -- la importacion desde Word es
  //    funcionalidad de este repo. Si falta, el panel de importacion pide su propio GET.
  documentosImportados?: SolRImplantacionDocumentoDto[]
}

// =============================================================================
// 🧺 ImplantacionCompletaDTO -- armado en el FRONT, no es un endpoint
// =============================================================================
//
// No hay un GET que devuelva todo junto: se compone con las queries que ya existen.
//
// ⚠️ `pruebas` estaba tipado `CatTipoPruebaDto[]`, que es el CATALOGO de tipos de prueba,
// no las pruebas de la solicitud. Ahora es SolNImplantacionPruebasDto[].
export interface ImplantacionCompletaDTO {
  solicitud: SolNImplantacionDto
  componentes: SolNImplantacionComponenteDto[]
  checklist: SolNImplantacionChecklistDto[]
  pruebas: SolNImplantacionPruebasDto[]
  documento: SolNImplantacionDocumentoDto | null
  avisoVersiones: SolNImplantacionAvisoVersionesDto | null
  voBo: SolNImplantacionVOBODto | null
}

// =============================================================================
// 📧 CORREOS -- POST /api/v2/correos/implantacion
// =============================================================================
//
// Espejo de NotificacionImplantacionRequestDto y NotificacionImplantacionDto del backend
// (back/.../dinamicas/dto/). Si alla cambia un campo, cambia acá.
//
// Lo que NO está acá: a quién le llega. El backend resuelve los destinatarios desde
// MINIFORMRESP.CORREO y su lista autorizada, y `para` es un PEDIDO del que sólo sobrevive
// lo que ya estaba autorizado — por eso la respuesta trae `destinatarios`: es la única
// forma de saber a quién le llegó de verdad.
export interface NotificacionImplantacionRequestDto {
  // Datos de la solicitud. `solicitudId` es null mientras el alta no se confirmó.
  solicitudId: number | null
  proyecto: string
  version: string
  sistema: string
  ambiente: string
  estado: string
  descripcion: string
  // Texto ya formateado, no fechas: el correo las muestra tal cual.
  fechaPlanteada: string
  fechaReal: string
  responsableProyecto: string
  responsableDesarrollo: string
  responsableImplantacion: string

  // Datos del paso. `paso` va como string libre: el backend no conoce los pasos del
  // wizard, para él es una etiqueta con la que clasificar el aviso.
  paso: string
  tituloPaso: string
  resumenPaso: string
  detalles: string[]
  pendientes: string[]

  // "aviso" | "detalle" | "accion". Un valor desconocido cae en "aviso" del lado del
  // servidor, no falla.
  plantilla: string

  // El borrador EDITADO por el usuario. Si van vacíos, el asunto y el cuerpo los arma el
  // servidor con la misma plantilla (TemplateImplantacion).
  asunto: string
  cuerpo: string
  // A quién pide mandarlo, separado por coma o ";". Vacío = a todos los responsables.
  para: string
}

export interface NotificacionImplantacionDto {
  // enviado: salió, o quedó en el log en modo simulado.
  enviado: boolean
  // simulado: el servidor no tiene recurso de correo configurado y el mensaje quedó en su
  // log en vez de salir a la red. Se dice en pantalla, no se disimula.
  simulado: boolean
  // fallo: el SMTP lo rechazó. Es el único caso que llega con HTTP 502.
  fallo: boolean
  mensaje: string
  solicitudId: number | null
  asunto: string
  // A quién le llegó de verdad.
  destinatarios: string[]
}

// ⭐ PRUEBA DE CORREO -- POST /v2/correos/prueba.
//
// La version minima del envio: el front solo manda la señal. El asunto y el cuerpo los
// pone el backend (son fijos) y el correo se autoenvia al propio remitente. Todos los
// campos son opcionales: se puede mandar {} .
export interface CorreoPruebaRequestDto {
  pantalla?: string
  paso?: string
  solicitudId?: number | null
  nota?: string
}

export interface CorreoPruebaDto {
  enviado: boolean
  simulado: boolean
  fallo: boolean
  mensaje: string
  asunto: string
  destinatarios: string[]
}

// =============================================================================
// 🐯 📚 CAT_DOCUMENTO  (catálogo) + importación de documentos desde Word
// =============================================================================
//
// CAT_DOCUMENTO
//   ID_DOCUMENTO  PK, secuencia CAT_DOCUMENTO_SEQ
//   DOCUMENTO     VARCHAR(200)  NOT NULL
//   PROYECTO_TI   BOOLEAN       NOT NULL   <- en pantalla y en el Word: "Solución TI"
//
// ⚠️ CAT_DOCUMENTO **no es** IMPL_DOCUMENTO. Los CAT_* son cosas ya prehechas (catálogos);
//    IMPL_DOCUMENTO es el documento real de una solicitud, el panel 1:1 con `completo` y
//    `comentario` que edita CampoDocumentacion. Son dos tablas distintas.
//
// CAT_DOCUMENTO define QUÉ FILAS se esperan en una importación: el Word sólo puede traer
// valores de `documento` que ya estén en el catálogo. No se dan de alta documentos nuevos
// desde la importación.
export interface CatDocumentoDto {
  // 📍 ID_DOCUMENTO. No es `id` pelado: cada catalogo del contrato expone su PK con su propio
  // nombre, y CAT_DOCUMENTO tambien. Leerlo como `id` daba undefined -> null en el confirmar.
  idDocumento: number
  documento: string
  proyectoTi: boolean
}

// SOL_R_IMPLANTACION_DOCUMENTO
//   ID_IMPLANTACION         PK + FK -> SOL_N_IMPLANTACION   NOT NULL  ┐ PK COMPUESTA
//   ID_DOCUMENTO            PK + FK -> CAT_DOCUMENTO        NOT NULL  ┘
//   ID_MINIFORMEST          FK -> MINIFORMEST               NOT NULL
//   ID_ETAPA_IMPLANTACION   FK -> CAT_ETAPA_IMPLANTACION    NULL      <- el único opcional
//   PROYECTO_TI             BOOLEAN                         NOT NULL
//
// 📌 SUPUESTO: el nombre de la tabla y su clave son decisión de este repo, porque todavía no
//    se sabe dónde guarda esto el proyecto real. La clave es compuesta porque CAT_DOCUMENTO
//    define las filas esperadas: una solicitud tiene como mucho UNA fila por documento del
//    catálogo, y así reimportar actualiza en vez de duplicar.
// Una fila de SOL_R_IMPLANTACION_DOCUMENTO tal como vuelve de la base.
//
// ⚠️ TRES CAMPOS SE FUERON: estado, etapa y proyectoTi. La tabla real no los tiene — es una
//    tabla de unión pura (id_implantacion, id_documento, completo). `proyectoTi` sigue
//    existiendo, pero dentro de `documento`, porque es columna de CAT_DOCUMENTO.
export interface SolRImplantacionDocumentoDto {
  // La solicitud ENTERA, no su id, aunque el nombre diga `id`.
  idImplantacion: SolNImplantacionDto
  documento: CatDocumentoDto
  completo: boolean
  // ID_ESTADO: lo unico que esta fila guarda de verdad. Null en las filas viejas, que se
  // insertaron antes de que la columna existiera.
  estado: CatEstadoDto | null
}

// Una fila lista para guardar. Es el DTO que llega a la base: por eso no lleva estado ni
// etapa, aunque el Word los traiga.
export interface SolRImplantacionDocumentoRequestDto {
  idImplantacion: number
  idDocumento: number
  // Sigue viajando porque el front lo muestra, pero el back ya NO lo persiste.
  completo: boolean
  // 📍 NO es nullable: ID_ESTADO es NOT NULL en la tabla. Una fila sin estado resoluble se
  // rechaza en la verificación y nunca llega hasta acá.
  idEstado: number
}

// ⭐ Una fila TAL COMO SE LEYÓ DEL WORD, que no es lo mismo que una fila guardable.
//
//    `estado`, `etapa` y `solucionTi` vienen como texto crudo, sin resolver contra ningún
//    catálogo, y NO se persisten: SOL_R_IMPLANTACION_DOCUMENTO no tiene columnas para ellos.
//    Se muestran en la verificación para que el usuario compare contra su documento y nada
//    más. Están acá, en un tipo aparte del request, justamente para que no se puedan mandar
//    a guardar por accidente.
export interface FilaLeidaImportacionDto {
  // 📍 El número de fila del Word, para poder señalar cuál se rechazó.
  numeroFila: number
  documento: CatDocumentoDto
  completo: boolean
  // Texto crudo del Word. Lo resuelve el front contra el catalogo cacheado, no el back.
  estado: string
  // Estos dos tambien son crudos, pero ademas no tienen columna: se descartan al confirmar.
  etapa: string
  solucionTi: string
}

// ⭐ PASO 1 de la importación: subir el .docx. El archivo va en base64 dentro del JSON
//    porque el cliente es un único axios con un solo helper de request; multipart obligaría
//    a habilitar el proveedor multipart de Jersey.
export interface ImportarDocumentosWordRequestDto {
  idImplantacion: number
  nombreArchivo: string
  archivoBase64: string
}

// ⭐ LO QUE VUELVE DEL PASO 1. **Nada de esto está guardado todavía.**
//
// El backend lee la tabla del .docx, resuelve cada celda contra los catálogos y devuelve el
// resultado para que el usuario lo VERIFIQUE contra su Word. Recién el paso 2 escribe.
//
// Tampoco se guarda el .docx que subió el usuario: de él sólo salen los datos. El único Word
// que vive en base es la plantilla en blanco que se descarga.
export interface PrevisualizacionImportacionDto {
  filasLeidas: number
  validas: number
  rechazadas: FilaRechazadaImportacionDto[]
  filas: FilaLeidaImportacionDto[]
}

// `numeroFila` cuenta como lo ve el usuario en Word: el encabezado es la fila 1.
export interface FilaRechazadaImportacionDto {
  numeroFila: number
  documento: string
  motivo: string
}

// ⭐ PASO 2: lo que el usuario verificó y acepta guardar. No se vuelve a mandar el Word —
//    viajan las filas ya revisadas, que pueden diferir de lo que decía el archivo.
export interface ConfirmarImportacionRequestDto {
  idImplantacion: number
  filas: SolRImplantacionDocumentoRequestDto[]
}

// =============================================================================
// 📝 LA PLANTILLA .DOCX NO TIENE DTO
// =============================================================================
//
// Es un archivo estático en frontend/public/plantilla-documentos.docx, no una fila en base.
// Vite lo copia al WAR al compilar, así que viaja dentro del EAR y se baja con un
// <a download> desde CampoDocumentacion. No hay endpoint ni tipo que mantener.
//
// ⚠️ SIGUE SIENDO ESTÁTICA en el sentido que importa: su tabla es un volcado de
//    CAT_DOCUMENTO hecho A MANO. No se regenera. Si se agregan documentos al catálogo, hay
//    que rehacer el .docx y volver a compilar.
//
//    La desincronización no rompe nada en silencio: una fila cuyo documento no esté en el
//    catálogo se rechaza en la previsualización, con su motivo y su número de fila.
//
// Acá estaban PlantillaDocumentoWordDto y PlantillaDocumentoWordRequestDto, contra la tabla
// PLANTILLA_DOCUMENTO_WORD. Se borró el slice entero.
