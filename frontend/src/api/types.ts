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
  idImplantacion: number // ID_IMPLANTACION    NOT NULL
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
  comentario: string | null // la unica que viaja en null
}

// =============================================================================
// 🧪 IMPL_PRUEBAS
// =============================================================================
//
// IMPL_PRUEBAS
//   ID_IMPLANTACION_PRUEBA  PK, secuencia IMPL_PRUEBAS_SEQ
//   ID_IMPLANTACION         FK -> SOL_N_IMPLANTACION  NOT NULL
//   ID_TIPO_PRUEBA          FK -> CAT_TIPO_PRUEBA     NOT NULL
//   ID_MINIFORMEST          FK -> MINIFORMEST         NOT NULL
//   RUTA                    VARCHAR(100)              NOT NULL
//   ALCANCE                 VARCHAR(100)              NOT NULL
//   RESULTADO               VARCHAR(100)              NOT NULL
//   COMENTARIO              VARCHAR(100)              NOT NULL
//   UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA)   <- UK_IMPL_PRUEBAS_IMPL_TIPO
//
// ⚠️ Dos cosas que la pantalla no respetaba:
//
//   - COMENTARIO es NOT NULL (al contrario que en el checklist). Antes era un campo
//     cualquiera que se podia dejar en blanco.
//   - El UNIQUE: una solicitud no puede tener DOS filas del mismo tipo de prueba. El
//     editor dejaba agregar N filas con el mismo tipo; la primera entraba y la segunda
//     moria con violacion de constraint, a mitad del envio.
export interface SolNImplantacionPruebasDto {
  id: number // ID_IMPLANTACION_PRUEBA
  idImplantacion: number // ID_IMPLANTACION NOT NULL
  idTipoPrueba: CatTipoPruebaDto // ID_TIPO_PRUEBA  NOT NULL
  idEstado: CatEstadoDto // ID_MINIFORMEST  NOT NULL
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
//   ID_IMPLANTACION_DOCUMENTO  PK, secuencia IMPL_DOCUMENTO_SEQ
//   ID_IMPLANTACION            FK -> SOL_N_IMPLANTACION  NOT NULL, UNIQUE
//   COMPLETO                   BOOLEAN                   NOT NULL  default false
//   COMENTARIO                 VARCHAR(100)              NOT NULL
//
// UNIQUE en ID_IMPLANTACION: hay a lo sumo UNA fila por solicitud. Por eso el endpoint es
// un PUT y no un POST.
export interface SolNImplantacionDocumentoDto {
  id: number // ID_IMPLANTACION_DOCUMENTO
  idImplantacion: number // ID_IMPLANTACION NOT NULL UNIQUE
  completo: boolean // COMPLETO   NOT NULL
  comentario: string // COMENTARIO VARCHAR(100) NOT NULL
}

// =============================================================================
// 📣 IMPL_AVISO_VERSIONES  (1:1 con la solicitud)
// =============================================================================
//
// IMPL_AVISO_VERSIONES
//   ID_IMPLANTACION_AVISO_VERSIONES  PK, secuencia IMPL_AVISO_VERSIONES_SEQ
//   ID_IMPLANTACION                  FK -> SOL_N_IMPLANTACION  NOT NULL, UNIQUE
//   REPORTE                          VARCHAR(100)              NOT NULL
export interface SolNImplantacionAvisoVersionesDto {
  id: number // ID_IMPLANTACION_AVISO_VERSIONES
  idImplantacion: number // ID_IMPLANTACION NOT NULL UNIQUE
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
//   ID_IMPLANTACION_VOBO  PK, secuencia IMPL_VOBO_SEQ
//   ID_IMPLANTACION       FK -> SOL_N_IMPLANTACION  NOT NULL, UNIQUE
//   PRUEBAS               BOOLEAN  NOT NULL  default false
//   CHECKLIST             BOOLEAN  NOT NULL  default false
//   DOCUMENTACION         BOOLEAN  NOT NULL  default false
//
// Las tres banderas las calcula el SERVIDOR cuando se guarda un panel; no se aceptan del
// cliente. La pantalla las lee y nada mas.
export interface SolNImplantacionVOBODto {
  id: number // ID_IMPLANTACION_VOBO
  pruebas: boolean // PRUEBAS       NOT NULL
  checklist: boolean // CHECKLIST     NOT NULL
  documentacion: boolean // DOCUMENTACION NOT NULL
  // ID_ESTADO, nullable: la revision humana, aparte de las tres banderas. Son filas
  // exclusivas de MINIFORMEST con id >= 400. null se lee como "sin revisar".
  estado?: CatEstadoDto | null
}
export interface SolNImplantacionVOBORequestDto {
  id: number
  pruebas: boolean
  checklist: boolean
  documentacion: boolean
  // Solo el id. null = no se toca el estado guardado (el backend lo ignora).
  idEstado?: number | null
}

// =============================================================================
// ❓ IMPL_RESULTADO (/v2/solicitudesImplResultado)
// =============================================================================
//
// 👀 SIN VERIFICAR. En el DDL de referencia no hay ninguna tabla de resultados: los
// resultados de prueba viven en IMPL_PRUEBAS.RESULTADO. Estos dos tipos quedan declarados
// solo porque client.ts los importa; el wizard no los usa en ningun punto.
//
// Si el endpoint se va a usar, hay que sacar su forma del backend: lo de abajo es el
// minimo para que client.ts compile, no un contrato.
export interface SolNImplantacionResultadoDto {
  id: number
  idImplantacion: number
  resultado: string
}
export interface SolNImplantacionResultadoRequestDto {
  idImplantacion: number
  resultado: string
}

// =============================================================================
// 📋 IMPL_CHECKLIST_TEMPLATE
// =============================================================================
//
// IMPL_CHECKLIST_TEMPLATE
//   PRIMARY KEY (ORDEN, NOMBRE, ID_TIPO_ARQUITECTURA)     <- COMPUESTA, sin id autogenerado
//   ORDEN                 INTEGER       NOT NULL
//   NOMBRE                VARCHAR(100)  NOT NULL
//   ID_TIPO_ARQUITECTURA  FK -> CAT_TIPO_ARQUITECTURA  NOT NULL
//   SECCION               VARCHAR(100)  NOT NULL
//   ACTIVIDAD             VARCHAR(100)  NOT NULL
//   DESCRIPCION           VARCHAR(100)  NOT NULL
//   CONEXION              VARCHAR(100)  NOT NULL
//   COMENTARIO            VARCHAR(100)  NULL
//
// ⚠️ Una PLANTILLA no es una fila: es el CONJUNTO de filas que comparten NOMBRE +
// ID_TIPO_ARQUITECTURA, ordenadas por ORDEN. La tabla no tiene id propio.
//
// Por eso `fetchSolNImplChecklistTemplPorId(id)` no puede recibir "el id de la plantilla":
// no existe tal cosa. Lo mas probable es que reciba ID_TIPO_ARQUITECTURA y devuelva todas
// las filas de esa arquitectura (que el front tendria que agrupar por NOMBRE). Esto hay que
// confirmarlo antes de prender las plantillas en la pantalla.
export interface SolRImplantacionChecklistTemplateFilaDto {
  orden: number // ORDEN       -- parte de la PK
  nombre: string // NOMBRE      -- parte de la PK
  idTipoArquitectura: number // ID_TIPO_ARQUITECTURA -- parte de la PK
  seccion: string // SECCION     VARCHAR(100) NOT NULL
  actividad: string // ACTIVIDAD   VARCHAR(100) NOT NULL
  descripcion: string // DESCRIPCION VARCHAR(100) NOT NULL
  conexion: string // CONEXION    VARCHAR(100) NOT NULL
  comentario: string | null // COMENTARIO  VARCHAR(100) NULL
}

// Lo que devuelve el endpoint: las filas sueltas. El agrupado por (nombre, arquitectura) lo
// hace quien las consume.
export type SolRImplantacionChecklistTemplateDto =
  SolRImplantacionChecklistTemplateFilaDto[]

// =============================================================================
// 🧾 ENVIO AGREGADO DE LA VERIFICACION -- POST /api/v2/solicitudesImplVerificacion
// =============================================================================
//
// Espejo de ImplantacionVerificacionRequestDto / ImplantacionVerificacionDto del backend
// (back/.../dinamicas/dto/). Si allá cambia un campo, cambia acá.
//
// ⭐ Es UN solo POST que reemplaza la secuencia de N POST por fila que hacía el front
//    contra /solicitudesImplChecklist y /solicitudesNImplPruebas. Las rutas viejas siguen
//    existiendo y declaradas: esta se suma, no las borra.
//
// ❗ PAYLOAD PARCIAL: cada panel es OPCIONAL. Clave ausente = "ese paso no se diligenció",
//    y el backend no lo toca. Pueden ir los cuatro, uno solo, o ninguno -- cuando alcanza
//    con el alta de la solicitud, no hace falta llamar a este endpoint.
//
// ❗ El Vo.Bo. NO va en el request: es salida, lo calcula el backend. Vuelve ya recalculado
//    en la respuesta, así que después de enviar no hace falta el GET a /solicitudesImplVOBO.

// Fila de checklist SIN idImplantacion: el id del padre viaja una sola vez, en la raíz del
// SolNImplantacionVerificacionRequestDto. Los catálogos siguen siendo objetos bajo nombres
// que dicen "id" -- es el contrato de producción, igual que en la ruta por panel.
export interface SolNImplantacionChecklistFilaRequestDto {
  idEtapaImplantacion: CatEtapaImplantacionDto
  idEstado: CatEstadoDto
  idResponsable: CatResponsableDto
  seccion: string
  actividad: string
  descripcion: string
  conexion: string
  comentario: string | null
}

// Fila de prueba SIN idImplantacion. Acá los catálogos son números pelados y no objetos:
// la incoherencia es de producción, no de este archivo.
export interface SolNImplantacionPruebasFilaRequestDto {
  idTipoPrueba: number
  idEstado: number
  ruta: string
  alcance: string
  resultado: string
  comentario: string
}

// IMPL_DOCUMENTO es 1:1 con la solicitud, así que el cuerpo no lleva ningún id: el backend
// hace upsert buscando por ID_IMPLANTACION.
export interface SolNImplantacionDocumentoRequestDto {
  completo: boolean
  comentario: string // VARCHAR(100) NOT NULL
}

// IMPL_AVISO_VERSIONES, también 1:1 y también sin id en el cuerpo. No confundir con
// SolNImplantacionAvisoVersionesUpdateDto, que es el de la ruta vieja y sí lleva `id`.
export interface SolNImplantacionAvisoVersionesRequestDto {
  reporte: string // VARCHAR(100) NOT NULL
}

export interface SolNImplantacionVerificacionRequestDto {
  idImplantacion: number
  checklist?: SolNImplantacionChecklistFilaRequestDto[]
  pruebas?: SolNImplantacionPruebasFilaRequestDto[]
  documento?: SolNImplantacionDocumentoRequestDto
  avisoVersiones?: SolNImplantacionAvisoVersionesRequestDto
}

// ❗ `checklist` y `pruebas` traen lo CREADO en esta llamada, no todo lo que tiene la
//    solicitud. `documento` y `avisoVersiones` son 1:1, así que ahí sí es el estado final.
export interface SolNImplantacionVerificacionDto {
  idImplantacion: number
  checklist: SolNImplantacionChecklistDto[]
  pruebas: SolNImplantacionPruebasDto[]
  documento: SolNImplantacionDocumentoDto | null
  avisoVersiones: SolNImplantacionAvisoVersionesDto | null
  voBo: SolNImplantacionVOBODto | null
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
