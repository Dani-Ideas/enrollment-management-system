import type {
  CatAmbienteDto,
  CatEstadoDto,
  CatEtapaImplantacionDto,
  CatResponsableDto,
  CatSistemaDto,
  CatTipoPruebaDto,
  SolNImplantacionChecklistRequestDto,
  SolNImplantacionComponenteRequestDto,
  SolNImplantacionConComponentesRequestDto,
  SolNImplantacionDto,
  SolNImplantacionPruebasRequestDto,
  SolNImplantacionRequestDto,
  SolNImplantacionVerificacionDto,
  SolNImplantacionVOBODto,
} from '@/api/types'
import type {
  FormAsyncValidateOrFn,
  FormValidateOrFn,
  ReactFormExtendedApi,
} from '@tanstack/react-form'

// 🧱 TIPOS DEL WIZARD -- ARCHIVO COMPLETO.
//
// Este archivo es el unico lugar donde conviven los DTO del backend y lo que la pantalla
// edita. La regla que ordena todo lo demas:
//
//   el backend habla de OBJETOS ANIDADOS y de ids obligatorios;
//   la pantalla edita FILAS con huecos (lo que el usuario todavia no eligio es null o "").
//
// Mezclar las dos cosas es lo que producia la mitad de los errores de tipo: un
// `SolNImplantacionChecklistRequestDto` recien agregado no tiene estado ni responsable, y
// forzarlo con `null as any` solo corre el error hasta runtime. Aca hay un tipo "Editable"
// por panel, y una funcion que lo convierte al DTO justo antes de enviarlo.

export const ACCIONES = ['crear', 'actualizar', 'consultar'] as const
export type Accion = (typeof ACCIONES)[number]

// =============================================================================
// 🗄️ LA BASE DE DATOS -- el largo real de cada columna de texto
// =============================================================================
//
// Sale del DDL (ver _contrato-api-types.ts). Esta aca y no suelto en cada Input por una
// razon concreta: ningun campo tenia maxLength, asi que se podia escribir 300 caracteres
// en una VARCHAR(100) y enterarse en el 500 del backend, con el texto ya perdido.
//
// En Oracle `''` ES NULL: un string vacio en una columna NOT NULL no se guarda como ""
// sino que rompe el insert. Por eso al lado de cada largo esta si la columna acepta null,
// y por eso los textos NOT NULL son obligatorios en la pantalla.
export const COLUMNAS = {
  // SOL_N_IMPLANTACION
  solicitud: {
    proyecto: 255, // NOT NULL
    version: 50, // NOT NULL
    // DESCRIPCION es CLOB: no tiene largo que limitar. La columna acepta null, pero la
    // pantalla la pide igual (es lo unico que explica para que es la solicitud).
  },
  // IMPL_COMPONENTE -- las tres NOT NULL
  componente: { nombre: 100, version: 100, ubicacion: 100 },
  // IMPL_CHECKLIST -- las cuatro primeras NOT NULL, comentario es la unica nullable
  checklist: {
    seccion: 100,
    actividad: 100,
    descripcion: 100,
    conexion: 100,
    comentario: 100,
  },
  // IMPL_PRUEBAS -- las cuatro NOT NULL (comentario incluido, al revés que en checklist)
  prueba: { ruta: 100, alcance: 100, resultado: 100, comentario: 100 },
  // IMPL_DOCUMENTO.COMENTARIO NOT NULL
  documento: { comentario: 100 },
  // IMPL_AVISO_VERSIONES.REPORTE NOT NULL
  aviso: { reporte: 100 },
  // SOL_N_IMPLANTACION_RESULTADO.COMENTARIO VARCHAR(100) NOT NULL
  resultado: { comentario: 100 },
} as const

// =============================================================================
// 📚 CATALOGOS -- EL CONTRATO QUE TODOS LOS Campo* COMPARTEN
// =============================================================================
//
// Antes cada componente declaraba su propio `interface Catalogo { data: {id: number;
// estado?: string}[] }`. Eso compilaba contra la base minimizada del ejemplo (donde la PK
// se llama `id` en todas las tablas) y NO contra produccion, donde cada catalogo trae su
// propia PK: idEstado, idSistema, idResponsable, y `id` solo en ambiente.
//
// Por eso el contrato es UNO y generico: cada Campo* pide `ConsultaCatalogo<CatEstadoDto>`
// y TypeScript ya sabe que la PK es `idEstado`. Si manana el DTO cambia, el error sale en
// el componente que lo lee, no en la pantalla ya corriendo.
export interface ConsultaCatalogo<T> {
  data: T[] | undefined
  isLoading: boolean
  isSuccess: boolean
}

export type ConsultaEstados = ConsultaCatalogo<CatEstadoDto>
export type ConsultaSistemas = ConsultaCatalogo<CatSistemaDto>
export type ConsultaAmbientes = ConsultaCatalogo<CatAmbienteDto>
export type ConsultaResponsables = ConsultaCatalogo<CatResponsableDto>
export type ConsultaEtapas = ConsultaCatalogo<CatEtapaImplantacionDto>
export type ConsultaTiposPrueba = ConsultaCatalogo<CatTipoPruebaDto>

// =============================================================================
// 📝 LOS CAMPOS DE LA SOLICITUD (TanStack Form)
// =============================================================================
//
// Todos string, incluidos los ids: un <select> devuelve string y un <input> devuelve
// string. La conversion a number pasa UNA vez, en camposADto().
export interface CamposFormulario {
  estadoId: string
  sistemaId: string
  responsableProyectoId: string
  responsableDesarrolloId: string
  responsableImplantacionId: string
  ambienteId: string
  proyecto: string
  version: string
  descripcion: string
  fechaPlanteada: string
  fechaReal: string
}

// 📌 ESTADO INICIAL DEL ALTA: toda solicitud nueva nace en el primer estado del catalogo
// MINIFORMEST (Pendiente / En progreso / Completada / Cancelada).
//
// Se busca por ID y no por nombre a proposito: el nombre es texto libre del catalogo y
// cualquier retoque de redaccion ("Pendiente" -> "Pendiente de revision") dejaria la
// busqueda sin resultado y el campo vacio, sin que nada avise. El ID es la PK, no cambia.
//
// Igual se BUSCA en el catalogo que ya llego del backend en vez de escribir el '1' en el
// campo: si esa fila no existe en esta base, el <select> no tendria ninguna <option> con
// ese value y el formulario quedaria mostrando el placeholder con un valor invisible
// adentro. Sin coincidencia devuelve '' y el usuario elige a mano, como antes.
export const ID_ESTADO_INICIAL = 1

export function estadoInicialId(estados: CatEstadoDto[] | undefined): string {
  const inicial = estados?.find((e) => e.idEstado === ID_ESTADO_INICIAL)
  return inicial === undefined ? '' : String(inicial.idEstado)
}

// 👔 TIPO DE ROL DEL RESPONSABLE (MINIFORMRESP.ID_TIPO_ROL): hay dos, jefe y
// empleado, y el 1 es el jefe.
//
// Regla: SOLO un jefe puede ser Responsable de Proyecto. Desarrollo e Implantacion no
// filtran nada -- ahi entra cualquiera de los dos tipos.
//
// El corte es <= ID_TIPO_ROL_JEFE y no ==: cuenta como jefe todo rol con id menor o igual
// al del jefe, asi que un rol mas alto que se agregue con un id mas chico (0, o el que
// sea) entra solo, sin tocar esta funcion.
//
// La REGLA vive solo en el front; la columna la manda el backend (MINIFORMRESP.ID_TIPO_ROL
// -> MiniFormRespDto.idTipoRol), pero es nullable y arranca en null en toda la tabla, asi
// que filtrarJefes() se apaga sola mientras nadie la traiga cargada. Sin esa salida el
// <select> de Responsable de Proyecto quedaria vacio y no habria con que crear una
// solicitud.
export const ID_TIPO_ROL_JEFE = 1

export function filtrarJefes(
  responsables: CatResponsableDto[] | undefined,
): CatResponsableDto[] {
  const lista = responsables ?? []
  const alguienTraeElRol = lista.some((r) => esRol(r.idTipoRol))
  if (!alguienTraeElRol) return lista
  return lista.filter(
    (r) => esRol(r.idTipoRol) && r.idTipoRol <= ID_TIPO_ROL_JEFE,
  )
}

// ✅ ESTADOS EXCLUSIVOS DEL CHECKLIST (MINIFORMEST, id >= 100).
//
// La tabla de estados sigue siendo UNA sola y no se agrega ninguna: el checklist usa filas
// de MINIFORMEST con id de 100 para arriba ("pendiente---CHKL", "en progreso---CHKL",
// "completada---CHKL", "cancelada---CHKL"), y la solicitud y las pruebas usan las de abajo
// de 100.
//
// El corte es por ID y no por el sufijo del nombre, por lo mismo que ID_ESTADO_INICIAL: el
// nombre es texto libre del catalogo y cualquier retoque de redaccion dejaria el filtro sin
// efecto, sin que nada avise. El sufijo "---CHKL" existe para que se distingan A LA VISTA
// en el <select>, no para filtrar.
export const ID_ESTADO_CHECKLIST_DESDE = 100

// 🚦 ESTADOS DEL PASO DE IMPLANTACION (MINIFORMEST, id 300-399).
//
// 300 Iniciada · 301 En proceso · 302 Implantada · 303 Fallida. Son el combo del paso
// `implantacion`, el que mueve SOL_N_IMPLANTACION.ID_ESTADO y deja la fila en
// SOL_N_IMPLANTACION_RESULTADO.
export const ID_ESTADO_IMPLANTACION_DESDE = 300

// El ancho de cada tramo: los ids se agrupan de centena en centena.
const ANCHO_TRAMO = 100

// ❗ ESTE CORTE AHORA TIENE COTA DE ARRIBA, y antes no.
//
//    Estaba escrito como `>= 100` a secas, con el razonamiento de que el checklist se queda
//    con todo lo de 100 para arriba porque no hay ningun otro tramo. Al agregarse el de
//    implantacion eso dejo de ser cierto: sin cota, esEstadoDeChecklist(300) daria true y el
//    <select> del checklist listaria 8 opciones en vez de 4, mezclando "Iniciada" con los
//    "---CHKL". El numero del tramo no cambia nada -- en 200 o en 500 pasaria igual --, lo
//    que hacia falta era acotar.
export function esEstadoDeChecklist(idEstado: number): boolean {
  return (
    idEstado >= ID_ESTADO_CHECKLIST_DESDE &&
    idEstado < ID_ESTADO_CHECKLIST_DESDE + ANCHO_TRAMO
  )
}

export function esEstadoDeImplantacion(idEstado: number): boolean {
  return (
    idEstado >= ID_ESTADO_IMPLANTACION_DESDE &&
    idEstado < ID_ESTADO_IMPLANTACION_DESDE + ANCHO_TRAMO
  )
}

// Los del checklist. Si la base todavia no tiene ninguno, devuelve la lista entera: con el
// filtro aplicado a secas el <select> quedaria VACIO y no habria forma de guardar una fila
// (checklistItemValido() exige estado), que es la misma trampa que CAT_ETAPA_IMPLANTACION.
// Falla abierto, igual que filtrarJefes().
export function filtrarEstadosChecklist(
  estados: CatEstadoDto[] | undefined,
): CatEstadoDto[] {
  const lista = estados ?? []
  const propios = lista.filter((e) => esEstadoDeChecklist(e.idEstado))
  return propios.length === 0 ? lista : propios
}

// Los de todo lo demas -- la solicitud y las pruebas -- o sea los de abajo de 100. Aca no
// hay salida de emergencia a proposito: si no quedara ninguno con id < 100 el catalogo
// estaria vacio de verdad, y mostrar los del checklist en el estado de la solicitud seria
// peor que mostrar nada.
//
// ❗ El corte es `< 100` y NO `!esEstadoDeChecklist`, que es como estaba. Con el tramo de
//    implantacion existiendo, negar el del checklist dejaria entrar los 300 al <select> de
//    la solicitud, que es el error espejo del que tenia el checklist.
export function filtrarEstadosGenerales(
  estados: CatEstadoDto[] | undefined,
): CatEstadoDto[] {
  return (estados ?? []).filter((e) => e.idEstado < ID_ESTADO_CHECKLIST_DESDE)
}

// Los del paso de implantacion. Falla abierto igual que filtrarEstadosChecklist: si la base
// todavia no tiene las filas 300-303 devuelve la lista entera, porque un <select> vacio
// dejaria el paso imposible de completar.
export function filtrarEstadosImplantacion(
  estados: CatEstadoDto[] | undefined,
): CatEstadoDto[] {
  const lista = estados ?? []
  const propios = lista.filter((e) => esEstadoDeImplantacion(e.idEstado))
  return propios.length === 0 ? lista : propios
}

// ❗ ACA ESTABAN estadoTerminalChecklist/estadoTerminalPruebas y las constantes
//    ID_ESTADO_COMPLETADA / ID_ESTADO_COMPLETADA_CHECKLIST, que resolvian "que estado cuenta
//    como terminado" para los botones de "Marcar completo" de cada fila.
//
//    Se fueron con el recalculador. Mientras el Vo.Bo. se derivaba de las filas, el estado
//    de cada fila ERA el Vo.Bo.; ahora el Vo.Bo. es una firma y el estado de la fila es solo
//    el estado de la fila, asi que nadie necesita saber cual de los dos ids es el terminal.
//    Si vuelve a hacer falta, esta en el commit 88884e4b.

// 🚦 LAS TRES BANDERAS DE IMPL_VOBO, juntas. Es la condicion para pasar al paso de
// implantacion, asi que se escribe UNA vez aca: la usan el tope de useSolImplantacionForm
// y el paso 'vobo' del pipeline de usePanelImplantacion, que antes la tenia copiada.
// (El `listos de 3` del resumen NO es esto: es un conteo, no la condicion.)
export function voBoCompleto(voBo: SolNImplantacionVOBODto | null): boolean {
  return voBo !== null && voBo.checklist && voBo.pruebas && voBo.documentacion
}

// 🔢 VERSION: digitos y puntos.
//
// Antes esto era soloDigitos() -- `replace(/\D/g, '')` -- y comia el punto, asi que no se
// podia escribir "2.1.0" ni "1.5": quedaba "210" y "15". El `pattern="[0-9.]*"` del input
// no lo salvaba, porque en un type="text" pattern NO bloquea el tipeo (solo marca el campo
// invalido al validar el form), y el onChange ya habia borrado el punto.
//
// Dejar pasar el punto es seguro de punta a punta: VERSION es VARCHAR(50) en la base
// (SolNImplantacionEty.version y ImplComponenteEty.version son String, y el request DTO
// solo le pone @Size(max = 50)). Nunca se convierte a number en ningun lado.
//
// inputMode="numeric" NO restringe nada: es una pista para el teclado del telefono, y en un
// teclado fisico deja escribir comas, signos y letras igual. La restriccion de verdad va en
// el onChange, que es lo unico que ve TODAS las formas de escribir (tipeo, pegado, arrastre
// de texto, autocompletado).
// 🔢 FORMA x.y.z -- TRES grupos como maximo. Antes esto solo filtraba los caracteres, asi
// que "1.2.2.1.1.1.1" pasaba entero: numeros y puntos son, pero no es una version.
//
// Se limpia en este orden y cada paso tiene su razon:
//   1. fuera todo lo que no sea digito o punto (pegar una URL deja solo sus numeros);
//   2. ".." -> "." -- tipear dos puntos seguidos no crea un grupo vacio;
//   3. un punto al principio se cae -- ".1" no es una version;
//   4. del cuarto grupo en adelante se descarta.
//
// Los estados INTERMEDIOS siguen siendo validos ("1", "1.", "1.2"): esto corre en cada
// tecla, asi que exigir la forma completa haria imposible escribirla.
export function soloVersion(valor: string): string {
  const limpio = valor
    .replace(/[^0-9.]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\./, '')
  const grupos = limpio.split('.')
  return grupos.length <= GRUPOS_VERSION
    ? limpio
    : grupos.slice(0, GRUPOS_VERSION).join('.')
}

// x.y.z: mayor, menor y parche.
const GRUPOS_VERSION = 3

// El null se descarta ANTES de comparar: en JS `null <= 1` es true (null se convierte en
// 0), asi que sin esta guarda una fila sin rol pasaria por jefe en una lista donde las
// demas si lo traen.
function esRol(idTipoRol: number | null | undefined): idTipoRol is number {
  return idTipoRol !== undefined && idTipoRol !== null
}

export const CAMPOS_VACIOS: CamposFormulario = {
  estadoId: '',
  sistemaId: '',
  responsableProyectoId: '',
  responsableDesarrolloId: '',
  responsableImplantacionId: '',
  ambienteId: '',
  proyecto: '',
  version: '',
  descripcion: '',
  fechaPlanteada: '',
  fechaReal: '',
}

// Los DIEZ genericos de validador tienen que resolver a sus constraints, no a `undefined`.
// Declararlos como `undefined` compila en este archivo y revienta en el que pasa el form
// de verdad, con un mensaje que no menciona ninguno de los dos.
export type FormImplantacion = ReactFormExtendedApi<
  CamposFormulario,
  FormValidateOrFn<CamposFormulario> | undefined,
  FormValidateOrFn<CamposFormulario> | undefined,
  FormAsyncValidateOrFn<CamposFormulario> | undefined,
  FormValidateOrFn<CamposFormulario> | undefined,
  FormAsyncValidateOrFn<CamposFormulario> | undefined,
  FormValidateOrFn<CamposFormulario> | undefined,
  FormAsyncValidateOrFn<CamposFormulario> | undefined,
  FormValidateOrFn<CamposFormulario> | undefined,
  FormAsyncValidateOrFn<CamposFormulario> | undefined,
  FormAsyncValidateOrFn<CamposFormulario> | undefined,
  unknown
>

// =============================================================================
// 🧩 COMPONENTES (IMPL_COMPONENTE)
// =============================================================================
//
// Aca el DTO de request YA sirve como fila editable: sus tres campos son string y el id es
// `number | null` (null = fila nueva, todavia sin POST). No hace falta un tipo aparte.
export type ComponenteEditable = SolNImplantacionComponenteRequestDto

// Los campos que el usuario escribe: `id` queda afuera a proposito, para que
// onCambiar(indice, campo, valor: string) no pueda apuntarle a la PK.
export type CampoComponente = Exclude<keyof ComponenteEditable, 'id'>

export const COMPONENTE_VACIO: ComponenteEditable = {
  id: null,
  componente: '',
  version: '',
  ubicacion: '',
}

// REGLA DE NEGOCIO: una solicitud necesita al menos un componente completo. Una fila en
// blanco no cuenta: se descarta al enviar.
//
// Los TRES campos son obligatorios, no dos. IMPL_COMPONENTE.DESCRIPCION (que tu DTO llama
// `ubicacion`) es VARCHAR(100) NOT NULL: antes el label decia "(opcional)" y esta funcion
// la ignoraba, asi que una fila sin ubicacion pasaba el filtro y moria en el insert.
export function componenteValido(c: ComponenteEditable): boolean {
  return (
    c.componente.trim() !== '' &&
    c.version.trim() !== '' &&
    c.ubicacion.trim() !== ''
  )
}

// =============================================================================
// ☑️ CHECKLIST (IMPL_CHECKLIST)
// =============================================================================
//
// La fila editable tiene los MISMOS nombres de campo que el DTO (idEtapaImplantacion,
// idEstado, idResponsable) para que el componente se lea igual, pero los tres catalogos son
// `| null`: una fila recien agregada no tiene nada elegido.
//
// Esto es lo que arregla el TS2345 de `etapaSeleccionada ?? null`: el ?? null es correcto
// -- lo que estaba mal era pedirle al tipo del request que aceptara el hueco.
export interface ChecklistFilaEditable {
  id: number | null
  idEtapaImplantacion: CatEtapaImplantacionDto | null
  idEstado: CatEstadoDto | null
  idResponsable: CatResponsableDto | null
  seccion: string
  actividad: string
  descripcion: string
  conexion: string
  comentario: string
}

// Nombre historico, se mantiene para no romper imports existentes.
export type ChecklistItemEditable = ChecklistFilaEditable

export const CHECKLIST_VACIO: ChecklistFilaEditable = {
  id: null,
  idEtapaImplantacion: null,
  idEstado: null,
  idResponsable: null,
  seccion: '',
  actividad: '',
  descripcion: '',
  conexion: '',
  comentario: '',
}

// SECCION, ACTIVIDAD, DESCRIPCION y CONEXION son NOT NULL -- las cuatro, no las dos
// primeras. COMENTARIO es la unica columna nullable de la tabla, asi que no entra aca.
export function checklistItemValido(f: ChecklistFilaEditable): boolean {
  return (
    f.idEtapaImplantacion !== null &&
    f.idEstado !== null &&
    f.idResponsable !== null &&
    f.seccion.trim() !== '' &&
    f.actividad.trim() !== '' &&
    f.descripcion.trim() !== '' &&
    f.conexion.trim() !== ''
  )
}

// Fila editable -> DTO. Devuelve null si la fila esta incompleta: asi el que envia filtra
// con `.filter((d) => d !== null)` en vez de mandar basura y esperar el 400.
//
// El criterio de "incompleta" es checklistItemValido(), EL MISMO con el que la pantalla
// pinta la fila en ambar. Antes aca solo se miraban los tres catalogos, asi que una fila
// con CONEXION vacia pasaba el filtro y moria en el insert por NOT NULL.
export function filaChecklistADto(
  f: ChecklistFilaEditable,
  idImplantacion: number,
): SolNImplantacionChecklistRequestDto | null {
  if (!checklistItemValido(f)) return null
  // Lo de abajo ya lo garantiza checklistItemValido; los if estan para que TypeScript lo
  // sepa tambien (no sigue el predicado hacia adentro).
  if (f.idEtapaImplantacion === null) return null
  if (f.idEstado === null) return null
  if (f.idResponsable === null) return null
  return {
    idImplantacion,
    idEtapaImplantacion: f.idEtapaImplantacion,
    idEstado: f.idEstado,
    idResponsable: f.idResponsable,
    seccion: f.seccion,
    actividad: f.actividad,
    descripcion: f.descripcion,
    conexion: f.conexion,
    // ❗ VIAJA '' Y NO null, igual que proyectoDebut, donde el DTO lo tiene @NotNull.
    //    Antes mandaba null por ser la unica columna nullable de IMPL_CHECKLIST -- en Oracle
    //    '' y null son lo mismo igual --, pero contra el back de alla ese null era un 400.
    comentario: f.comentario.trim(),
  }
}

// =============================================================================
// 🧪 PRUEBAS (IMPL_PRUEBAS)
// =============================================================================
//
// Aca los catalogos se guardan como ID y no como objeto, porque el DTO de request pide
// numeros planos. En la fila editable son `number | null` por el mismo motivo que arriba:
// null = todavia sin elegir.
export interface PruebaItemEditable {
  // ❗ NO HAY `id`. IMPL_PRUEBAS tiene clave primaria COMPUESTA
  //    (ID_IMPLANTACION, ID_TIPO_PRUEBA): no existe un id de fila. Antes habia un
  //    `id: number | null` que era la PK sustituta ID_IMPLANTACION_PRUEBA, una columna que
  //    la tabla real no tiene.
  //
  // ⭐ `guardada` ocupa su lugar, pero NO es lo mismo: el id servia para elegir entre POST
  //    y PUT, y eso ya no hace falta (el guardado es un upsert por la clave). Lo unico que
  //    la pantalla todavia necesita saber es si la fila YA existe en la base, por dos
  //    motivos, los dos consecuencia de que no haya DELETE:
  //      - el <select> de tipo de prueba se bloquea: cambiarlo seria cambiarle la identidad
  //        a la fila, o sea crear otra y dejar la vieja huerfana para siempre;
  //      - Quitar se deshabilita: no hay con que borrarla del servidor.
  guardada: boolean
  idTipoPrueba: number | null
  idEstado: number | null
  ruta: string
  alcance: string
  resultado: string
  comentario: string
}

export const PRUEBA_ITEM_VACIO: PruebaItemEditable = {
  guardada: false,
  idTipoPrueba: null,
  idEstado: null,
  ruta: '',
  alcance: '',
  resultado: '',
  comentario: '',
}

// Nombre historico (era la fila de prueba vacia, no una implantacion vacia).
export const IMPLANTACION_VACIO: PruebaItemEditable = PRUEBA_ITEM_VACIO

// Lo que un <select>/<input> puede devolver para una fila de prueba. El select de tipo y
// el de estado devuelven el id ya convertido a number; "" se vuelve null.
export type ValorPrueba = string | number | null

// Las cuatro columnas de texto de IMPL_PRUEBAS son NOT NULL, COMENTARIO incluido. Es la
// diferencia con el checklist, donde el comentario si es opcional.
export function pruebaItemValido(p: PruebaItemEditable): boolean {
  return (
    p.idTipoPrueba !== null &&
    p.idEstado !== null &&
    p.ruta.trim() !== '' &&
    p.alcance.trim() !== '' &&
    p.resultado.trim() !== '' &&
    p.comentario.trim() !== ''
  )
}

// 🔑 (ID_IMPLANTACION, ID_TIPO_PRUEBA) es la CLAVE PRIMARIA de IMPL_PRUEBAS: una solicitud
// NO puede tener dos filas del mismo tipo de prueba, porque serian la misma fila.
//
// ⚠️ ESTA FUNCION AHORA IMPORTA MAS QUE ANTES, no menos. Cuando la pareja era un UNIQUE
//    sobre una PK sustituta, dos filas del mismo tipo reventaban en la base con violacion de
//    constraint: feo, pero ruidoso. Ahora el guardado es un upsert por esa clave, asi que la
//    segunda fila PISA a la primera sin decir nada y el usuario pierde lo que escribio.
//
//    Devuelve los ids de tipo repetidos para que la pantalla avise ANTES de mandar nada.
export function tiposPruebaRepetidos(pruebas: PruebaItemEditable[]): number[] {
  const vistos = new Set<number>()
  const repetidos = new Set<number>()
  for (const p of pruebas) {
    if (p.idTipoPrueba === null) continue
    if (vistos.has(p.idTipoPrueba)) {
      repetidos.add(p.idTipoPrueba)
    } else {
      vistos.add(p.idTipoPrueba)
    }
  }
  return [...repetidos]
}

// Mismo criterio que arriba: pruebaItemValido() decide, aca solo se convierte.
export function filaPruebaADto(
  p: PruebaItemEditable,
  idImplantacion: number,
): SolNImplantacionPruebasRequestDto | null {
  if (!pruebaItemValido(p)) return null
  if (p.idTipoPrueba === null) return null
  if (p.idEstado === null) return null
  return {
    idImplantacion,
    idTipoPrueba: p.idTipoPrueba,
    idEstado: p.idEstado,
    ruta: p.ruta,
    alcance: p.alcance,
    resultado: p.resultado,
    comentario: p.comentario,
  }
}

// =============================================================================
// 📄 DOCUMENTACION Y AVISO DE VERSIONES
// =============================================================================

export interface DocumentoEditable {
  completo: boolean
  comentario: string
}
export const DOCUMENTO_VACIO: DocumentoEditable = {
  completo: false,
  comentario: '',
}

// IMPL_DOCUMENTO.COMENTARIO es VARCHAR(100) NOT NULL: no alcanza con tildar "completo".
export function documentoValido(d: DocumentoEditable): boolean {
  return d.comentario.trim() !== ''
}

export interface AvisoVersionEditable {
  reporte: string
}
export const AVISO_VERSION_VACIO: AvisoVersionEditable = { reporte: '' }

// IMPL_AVISO_VERSIONES.REPORTE es VARCHAR(100) NOT NULL.
export function avisoValido(a: AvisoVersionEditable): boolean {
  return a.reporte.trim() !== ''
}

// =============================================================================
// 🧾 EL PAYLOAD PARCIAL DE LA VERIFICACION
// =============================================================================
//
// ⭐ Acá se arma el cuerpo del único POST que manda los pasos dinámicos. Una sola función
//    decide QUÉ viaja, y la regla es una sola: **viaja lo que está diligenciado, y nada
//    más**. Un paso sin completar no manda la clave; no manda la clave vacía.
//
// ❗ Lo que esta función NO mira, a propósito:
//    - el ambiente. Si un ambiente no lleva documentación ni Vo.Bo., el usuario nunca llena
//      esos campos y por eso no viajan. La consecuencia sale sola de los datos; no hay
//      ningún `if (ambiente === 4)` acá ni tiene que haberlo;
//    - los pasos del wizard. No le importa en qué paso se apretó el botón ni cuántos pasos
//      tenía el flujo. Recibe el estado y lo traduce;
//    - el Vo.Bo. No es entrada de ESTE armado: se firma aparte, con su propio PUT.
//
// El criterio de "diligenciado" es el MISMO que usa la pantalla para pintar los campos en
// ámbar: checklistItemValido / pruebaItemValido / documentoValido / avisoValido. Si cambia
// uno, cambian los dos comportamientos juntos y no se pueden desincronizar.

// ❗ ACA ESTABAN filaChecklistADtoSinId() y filaPruebaADtoSinId(): las filas sin la FK al
//    padre, para el cuerpo del envio agregado. Se fueron con el. Las que quedan son
//    filaChecklistADto() y filaPruebaADto(), que SI llevan el idImplantacion, porque las
//    rutas por panel lo piden en cada fila.

// Lo que la pantalla tiene cargado de los cuatro paneles, tal cual lo guarda el hook.
export interface EstadoVerificacion {
  checklist: ChecklistFilaEditable[]
  pruebas: PruebaItemEditable[]
  documento: DocumentoEditable
  aviso: AvisoVersionEditable
}

// ❗ ACA ESTABA verificacionADto(): armaba el cuerpo del POST agregado con las claves que
//    tuvieran algo adentro. Se fue con el envio agregado. Hoy cada paso manda lo suyo y
//    quien decide que viaja es el guardado del paso, en useSolImplantacionForm.

// ⭐ EL CAMINO DE VUELTA: DTO -> lo que la pantalla edita.
//
// Hace falta para "actualizar". Sin esto los editores de checklist y pruebas arrancaban
// VACIOS aunque la solicitud ya tuviera filas guardadas, y eso con un PUT que reemplaza es
// catastrofico: enviar sin cargar borraria todo lo que habia.
//
// Cada fila se marca como venida de la base: el checklist conserva su `id` (su tabla SI
// tiene PK propia) y las pruebas se marcan con `guardada: true` (su clave es compuesta y no
// hay id de fila). En los dos casos es lo que distingue una fila guardada de una recien
// agregada, que es lo que decide si se puede quitar.
export function verificacionACampos(d: SolNImplantacionVerificacionDto): EstadoVerificacion {
  return {
    checklist: d.checklist.map((f) => ({
      id: f.id,
      idEtapaImplantacion: f.idEtapaImplantacion,
      idEstado: f.idEstado,
      idResponsable: f.idResponsable,
      seccion: f.seccion,
      actividad: f.actividad,
      descripcion: f.descripcion,
      conexion: f.conexion,
      // La columna es nullable pero el editor trabaja con string: null se lee como vacio.
      comentario: f.comentario ?? '',
    })),
    // Las respuestas anidan el catalogo y los editores guardan el id pelado.
    //
    // guardada: true porque estas filas vienen de la base. Es lo que bloquea su <select> de
    // tipo y su boton Quitar.
    pruebas: d.pruebas.map((p) => ({
      guardada: true,
      // `prueba` y `estado`, sin prefijo: asi los manda produccion. Ver
      // SolNImplantacionPruebasDto en api/types.ts.
      idTipoPrueba: p.prueba.id,
      idEstado: p.estado.idEstado,
      ruta: p.ruta,
      alcance: p.alcance,
      resultado: p.resultado,
      comentario: p.comentario,
    })),
    // Los 1:1 pueden no existir todavia: ahi va el vacio, no null.
    //
    // ⚠️ La condicion va INVERTIDA a proposito, no con `=== null`: asi cubre tambien la
    //    clave ausente. Con `=== null`, un `documento` que no viene en el JSON es
    //    `undefined`, la comparacion da false, y se caia leyendo `.completo` de undefined.
    documento: d.documento
      ? { completo: d.documento.completo, comentario: d.documento.comentario }
      : { ...DOCUMENTO_VACIO },
    aviso: d.avisoVersiones
      ? { reporte: d.avisoVersiones.reporte }
      : { ...AVISO_VERSION_VACIO },
  }
}

// ❗ ACA ESTABA hayAlgoQueEnviar(): decidia si el POST agregado valia la pena o se
//    salteaba entero. Se fue con el. Lo equivalente por paso es hayAlgoEn(), dentro del
//    hook, que es lo que habilita o deshabilita cada boton de Guardar.

export const VOBO_VACIO: SolNImplantacionVOBODto = {
  id: 0,
  pruebas: false,
  checklist: false,
  documentacion: false,
}

// =============================================================================
// 📋 PLANTILLAS DE CHECKLIST
// =============================================================================
//
// Lo que CampoRegistroChecklist necesita para ofrecer plantillas. Es UNO para toda la
// pantalla: guardar() recibe las filas del checklist que lo llama.
//
// 👀 En produccion todavia NO hay endpoints de plantillas: client.ts solo trae
// fetchSolNImplChecklistTemplPorId (UNA plantilla por id), sin listado y sin guardado. El
// hook devuelve este contrato con `noDisponible` lleno: la UI se dibuja, el select y los
// botones salen apagados con el motivo a la vista, y el dia que existan los endpoints se
// cambia SOLO el hook -- ni este tipo ni el componente.
// 📋 Una plantilla en el selector. La identidad es la ETAPA: la tabla no tiene id de
// plantilla ni nombre (ver IMPL_CHECKLIST_TEMPLATE en api/types.ts).
export interface PlantillaChecklistResumen {
  idEtapaImplantacion: number
  etapaImplantacion: string
  cantidadFilas: number
}

export interface PlantillasChecklistApi {
  query: { data: PlantillaChecklistResumen[] | undefined; isLoading: boolean }
  // Las ETAPAS, para elegir a cuál se guardan unas filas nuevas. Antes acá iban las
  // arquitecturas, que es por lo que agrupaba la tabla vieja.
  etapas: { id: number; nombre: string }[]
  aplicar: (idEtapaImplantacion: number) => void
  guardar: (
    idEtapaImplantacion: string,
    filas: ChecklistFilaEditable[],
  ) => void
  trabajando: boolean
  error: string | null
  guardada: string | null
  // null = la funcion anda. Con texto, la UI se apaga y lo muestra.
  noDisponible: string | null
}

// =============================================================================
// 👁️ VISTA DE UNA SOLICITUD (lo que se MUESTRA, no lo que se guarda)
// =============================================================================
//
// DetalleImplantacion y CampoVistaDetalle pintan texto. El DTO del backend trae los
// catalogos como OBJETO (`estado: {idEstado, estado, categoria}`), asi que `{solicitud.estado}`
// no es un ReactNode: es un objeto, y React tira en runtime aunque TS lo deje pasar por un
// `any` intermedio.
//
// Por eso hay un view model plano, con DOS constructores: uno desde el DTO (una solicitud
// que ya existe) y otro desde los campos del formulario (la vista previa de "confirmar",
// donde todavia no hay DTO ninguno). Antes esa vista previa se casteaba al DTO y mentia.
export interface VistaImplantacion {
  id: number
  proyecto: string
  version: string
  estado: string
  sistema: string
  responsableProyecto: string
  responsableDesarrollo: string
  responsableImplantacion: string
  ambiente: string
  descripcion: string | null
  fechaPlanteada: string
  fechaReal: string | null
}

export function vistaDesdeDto(s: SolNImplantacionDto): VistaImplantacion {
  return {
    id: s.idImplantacion,
    proyecto: s.proyecto,
    version: s.version,
    estado: s.estado.estado,
    sistema: s.sistema.nombre,
    responsableProyecto: s.responsableProyecto.nombreLargo,
    responsableDesarrollo: s.responsableDesarrollo.nombreLargo,
    responsableImplantacion: s.responsableImplantacion.nombreLargo,
    ambiente: s.ambiente.nombre,
    descripcion: s.descripcion,
    fechaPlanteada: s.fechaImplantacionPlaneada ?? '',
    fechaReal: s.fechaImplantacionReal,
  }
}

// Los catalogos que hacen falta para traducir un id a su texto.
export interface CatalogosParaVista {
  estados: CatEstadoDto[] | undefined
  sistemas: CatSistemaDto[] | undefined
  responsables: CatResponsableDto[] | undefined
  ambientes: CatAmbienteDto[] | undefined
}

export function vistaDesdeCampos(
  c: CamposFormulario,
  cat: CatalogosParaVista,
): VistaImplantacion {
  const responsable = (id: string): string =>
    cat.responsables?.find((r) => String(r.idResponsable) === id)
      ?.nombreLargo ?? ''
  return {
    id: 0,
    proyecto: c.proyecto,
    version: c.version,
    estado:
      cat.estados?.find((e) => String(e.idEstado) === c.estadoId)?.estado ?? '',
    sistema:
      cat.sistemas?.find((s) => String(s.idSistema) === c.sistemaId)?.nombre ??
      '',
    responsableProyecto: responsable(c.responsableProyectoId),
    responsableDesarrollo: responsable(c.responsableDesarrolloId),
    responsableImplantacion: responsable(c.responsableImplantacionId),
    ambiente:
      cat.ambientes?.find((a) => String(a.id) === c.ambienteId)?.nombre ?? '',
    descripcion: c.descripcion.trim() === '' ? null : c.descripcion,
    // En la vista previa la fecha se muestra como la escribio el usuario, con espacio en
    // vez de la T del input: "2026-03-01 10:00", no "2026-03-01T10:00".
    fechaPlanteada: c.fechaPlanteada.replace('T', ' '),
    fechaReal: c.fechaReal.trim() === '' ? null : c.fechaReal,
  }
}

// =============================================================================
// 🕐 FECHAS
// =============================================================================

// El backend guarda LocalDateTime; el input type="datetime-local" solo entiende hasta el
// minuto -- truncar alcanza. Acepta las dos formas que devuelve el backend: ISO
// ("2026-03-01T10:00:00") y formato Java ("01/03/2026 10:00:00").
export function aInputDatetime(fechaJava: string | null): string {
  if (!fechaJava) return ''
  if (fechaJava.includes('T')) return fechaJava.slice(0, 16)

  const [fecha, hora] = fechaJava.split(' ')
  if (fecha === undefined || hora === undefined) return ''
  const [dia, mes, anio] = fecha.split('/')
  const [horas, minutos] = hora.split(':')
  if (dia === undefined || mes === undefined || anio === undefined) return ''
  if (horas === undefined || minutos === undefined) return ''
  return `${anio}-${mes}-${dia}T${horas}:${minutos}`
}

// Formato Java para el backend: dd/MM/yyyy HH:mm:ss
export function aFormatoJava(fecha: string): string {
  if (!fecha) return ''
  const [parteFecha, parteHora] = fecha.split('T')
  if (parteFecha === undefined || parteHora === undefined) return fecha
  const [anio, mes, dia] = parteFecha.split('-')
  const [horas, minutos] = parteHora.split(':')
  if (anio === undefined || mes === undefined || dia === undefined) return fecha
  if (horas === undefined || minutos === undefined) return fecha
  return `${dia}/${mes}/${anio} ${horas}:${minutos}:00`
}

// =============================================================================
// 📌 PASOS DINAMICOS -- NUCLEO: cuantos pasos hay, cuales y como se llaman
// =============================================================================
//
// El flujo es LINEAL y de UNA sola solicitud: todo cuelga de un id_implantacion
// (IMPL_CHECKLIST, IMPL_PRUEBAS, IMPL_DOCUMENTO, IMPL_AVISO_VERSIONES e IMPL_VOBO apuntan
// todas a SOL_N_IMPLANTACION).
//
//     crear:                registro -> confirmar-creacion -> checklist -> pruebas [-> cierre]
//     actualizar/consultar: elegir-solicitud -> registro    -> checklist -> pruebas [-> cierre]
//
//     cierre (SOLO produccion) = documentacion -> vobo -> implantacion -> aviso-versiones
//
// El cierre es solo de los ambientes que llevan paneles (ver ambienteConPaneles): en los
// demas no se firma documentacion ni Vo.Bo., asi que pedirlos dejaba el stepper con pasos
// imposibles de completar y el flujo termina en pruebas.
//
// ⚠️ YA NO HAY UN ENVIO FINAL. Cada paso se guarda solo, con su propio boton y contra la
// ruta de su panel, asi que el orden del cierre ya no condiciona que viaja: lo que hubo en
// 'aviso-versiones' se guarda ahi y nada mas. Ver PASOS_GUARDABLES mas abajo.
export type PasoCadena =
  | 'elegir-solicitud'
  | 'registro'
  | 'confirmar-creacion'
  | 'checklist'
  | 'pruebas'
  | 'documentacion'
  | 'vobo'
  // Los dos ultimos del cierre de produccion. Estuvieron declarados sin pantalla un buen
  // rato: ahora tienen su case en el carrusel y entran en pasosDe() cuando conPaneles.
  | 'implantacion'
  | 'aviso-versiones'

// 📌 LOS PASOS QUE SE GUARDAN SOLOS. Cada uno tiene su endpoint y su boton de guardar.
//
// 'vobo' NO esta: no se guarda como paso. Las tres firmas se mandan una por una desde el
// panel de cada una, con PUT /solicitudesImplVOBO/{id}.
// 'implantacion' tampoco: son dos fechas de solo lectura.
export type PasoGuardable = Extract<
  PasoCadena,
  'checklist' | 'pruebas' | 'documentacion' | 'aviso-versiones'
>

export const PASOS_GUARDABLES: PasoGuardable[] = [
  'checklist',
  'pruebas',
  'documentacion',
  'aviso-versiones',
]

// ❗ ACA ESTABA esPasoGuardable(paso): un type guard exportado que no usaba NADIE, ni en
//    este archivo ni en el resto de src/. Se fue. Si vuelve a hacer falta, es un
//    PASOS_GUARDABLES.includes() de una linea.

// Lo que la pantalla necesita saber de un paso guardable.
export interface EstadoGuardado {
  // Hay algo escrito que todavia NO salio al backend -> el resumen lo pinta en ambar.
  pendiente: boolean
  // Hay algo que guardar (aunque sea identico a lo guardado): habilita el boton.
  hayAlgo: boolean
  guardando: boolean
  error: string | null
  guardado: boolean
}

// 📌 PASOS DINAMICOS: la lista de pasos del flujo actual.
export function pasosDe(
  accion: Accion | null,
  conPaneles: boolean,
): PasoCadena[] {
  if (accion === null) return []
  // 📌 PASOS DINAMICOS: el cierre de produccion, en orden. 'aviso-versiones' va ultimo
  // porque ahi vive el boton de envio (ver el diagrama de arriba).
  const cierre: PasoCadena[] = conPaneles
    ? ['documentacion', 'vobo', 'implantacion', 'aviso-versiones']
    : []
  if (accion === 'crear') {
    // Los cuatro del cierre NO se escriben aca: salen de `cierre`, que ya sabe si este
    // ambiente los lleva. Escribirlos sueltos ademas de "...cierre" los duplicaba en
    // produccion -- y el carrusel usa el nombre del paso como key de React, asi que dos
    // 'vobo' en la lista son dos CarouselItem con la misma key.
    return ['registro', 'confirmar-creacion', 'checklist', 'pruebas', ...cierre]
  }
  // Actualizar y consultar son el mismo recorrido: lo que cambia es que uno deja editar.
  // Los dos EMPIEZAN eligiendo cual solicitud se toca -- sin este paso no habia forma de
  // elegirla y el wizard arrancaba en un registro vacio.
  return ['elegir-solicitud', 'registro', 'checklist', 'pruebas', ...cierre]
}

// 📌 PASOS DINAMICOS: una sola etiqueta por paso. Antes habia un mapa por accion y los de
// "actualizar" nombraban pasos que esa accion no produce ('catalogo', 'datos-proyecto'...),
// asi que etiquetaPaso() devolvia "" y el stepper salia sin nombres.
const ETIQUETAS: Record<PasoCadena, string> = {
  'elegir-solicitud': 'Elegir solicitud',
  registro: 'Registro de la solicitud',
  'confirmar-creacion': 'Confirmación del alta',
  checklist: 'Checklist',
  pruebas: 'Pruebas',
  documentacion: 'Documentación',
  vobo: 'Vo.Bo.',
  implantacion: 'Implantación',
  'aviso-versiones': 'Aviso de nuevas versiones',
}

export function etiquetaPaso(
  accion: Accion | null,
  indice: number,
  conPaneles: boolean,
): string {
  if (accion === null) return ''
  const paso = pasosDe(accion, conPaneles)[indice]
  if (paso === undefined) return ''
  return ETIQUETAS[paso]
}

export function totalPasos(accion: Accion | null, conPaneles: boolean): number {
  return pasosDe(accion, conPaneles).length
}

// Los tres pasos que el VoBo mide, en el mismo orden que las columnas de IMPL_VOBO.
export const PASOS_VOBO = ['checklist', 'pruebas', 'documentacion'] as const

// 🚦 EL ORDEN DE LA CASCADA, que es el mismo de PASOS_VOBO y no es casualidad: el checklist
// sale de los requerimientos, pruebas es el reporte de esas pruebas y documentacion son los
// reportes formales, asi que cada firma se apoya en la anterior.
//
// El backend solo acepta los PREFIJOS de esta cadena (ImplantacionVoBoServiceImpl
// .exigirCascada), asi que firmar la posicion `i` es mandar true hasta `i` y false despues.
// Negar es mandar las tres en false.
export type FirmaVoBo = (typeof PASOS_VOBO)[number]

// El estado que hay que mandar para que quede firmado hasta `firma` inclusive.
export function firmasHasta(firma: FirmaVoBo): Record<FirmaVoBo, boolean> {
  const hasta = PASOS_VOBO.indexOf(firma)
  return {
    checklist: hasta >= 0,
    pruebas: hasta >= 1,
    documentacion: hasta >= 2,
  }
}

// ¿Esta firmado lo que esta firma necesita de arriba? El checklist no necesita nada.
export function cascadaHabilita(
  firma: FirmaVoBo,
  voBo: SolNImplantacionVOBODto | null,
): boolean {
  if (firma === 'checklist') return true
  if (firma === 'pruebas') return voBo?.checklist === true
  return voBo?.pruebas === true
}

// 📌 PASOS DINAMICOS: que ambiente lleva el cierre (documentacion, Vo.Bo., implantacion y
// aviso de versiones).
//
// ⚠️ POR NOMBRE, NO POR ID, y es la correccion de un bug real. Antes esto era
// `ambienteId === '4'` con el comentario "en esta base el 4 es produccion". En esta base
// Produccion es el 3 (MINIFORMAMB tiene Desarrollo=1, QA=2, Produccion=3), asi que la
// comparacion daba false SIEMPRE y el cierre no aparecia nunca: ni documentacion, ni Vo.Bo.,
// ni los dos pasos nuevos. El stepper se quedaba en cuatro pasos en cualquier ambiente.
//
// El id de un catalogo depende de con que datos se cargo la base y cambia entre entornos;
// el nombre es lo que el usuario eligio. esAmbienteProduccion() ya normaliza acentos y
// mayusculas y descarta "preproduccion", asi que esto es resolver el id contra el catalogo
// y preguntarle a ese helper.
//
// Devuelve false mientras el catalogo no llego. No es problema: el efecto de
// useSolImplantacionForm que vigila ultimoPaso desbloquea los pasos que aparecen cuando
// llevaPaneles pasa a true un render despues.
export function ambienteConPaneles(
  ambienteId: string | undefined,
  ambientes: CatAmbienteDto[] | undefined,
): boolean {
  if (!ambienteId) return false
  const nombre = ambientes?.find((a) => String(a.id) === ambienteId)?.nombre
  return esAmbienteProduccion(nombre)
}

// La misma pregunta pero por NOMBRE, para quien tenga el ambiente aplanado a texto y no su
// id (el panel, por ejemplo). Sin acentos y en minusculas para que "Producción",
// "PRODUCCION" y "produccion" entren igual.
export function esAmbienteProduccion(nombre: string | undefined): boolean {
  if (nombre === undefined) return false
  const normalizado = nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
  return (
    normalizado.includes('produccion') && !normalizado.includes('preproduccion')
  )
}

// =============================================================================
// 🔄 CAMPOS -> DTO
// =============================================================================

export function camposADto(
  c: CamposFormulario,
  idImplantacion: number,
): SolNImplantacionRequestDto {
  return {
    idImplantacion,
    idEstado: Number(c.estadoId),
    idSistema: Number(c.sistemaId),
    idResponsableProyecto: Number(c.responsableProyectoId),
    idResponsableDesarrollo: Number(c.responsableDesarrolloId),
    idResponsableImplantacion: Number(c.responsableImplantacionId),
    idAmbiente: Number(c.ambienteId),
    proyecto: c.proyecto,
    version: c.version,
    descripcion: c.descripcion.trim() === '' ? null : c.descripcion,
    fechaImplantacionPlaneada: aFormatoJava(c.fechaPlanteada),
    fechaImplantacionReal:
      c.fechaReal.trim() === '' ? null : aFormatoJava(c.fechaReal),
  }
}

// Campos + componentes -> DTO. Las filas en blanco se descartan con el MISMO criterio que
// usa la validacion de la pantalla (componenteValido), para que lo que se envia sea
// exactamente lo que el usuario vio como completo.
export function camposYComponentesADto(
  c: CamposFormulario,
  comps: ComponenteEditable[],
  idImplantacion: number,
): SolNImplantacionConComponentesRequestDto {
  return {
    implantacion: camposADto(c, idImplantacion),
    componentes: comps.filter(componenteValido),
  }
}

// =============================================================================
// ◽ RESUMEN (el panel lateral de "crear")
// =============================================================================

export const CORTE_ESCRITORIO = '(min-width: 1024px)'

export const PANEL_RESUMEN = {
  defecto: '280px',
  minimo: '220px',
  maximo: '420px',
  colapsado: '0px',
} as const

export interface FilaResumen {
  etiqueta: string
  valor: string
}

// 🚦 El veredicto del Vo.Bo. de una seccion del resumen.
//
// 'anulado' NO sobrevive a un F5: IMPL_VOBO no tiene columna de estado -- son tres
// booleanos y nada mas --, asi que "negado" y "todavia nadie lo miro" son la MISMA fila en
// la base. Lo unico que los distingue es que el usuario acaba de apretar Negar en esta
// sesion. Al recargar, un anulado se ve como pendiente.
export type VeredictoVoBo = 'dado' | 'anulado' | 'pendiente'

export interface SeccionResumen {
  titulo: string
  filas: FilaResumen[]
  pendiente: boolean
  // Solo lo llevan las tres secciones que se firman: checklist, pruebas y documentacion.
  voBo?: VeredictoVoBo
}

// =============================================================================
// 🎨 PALETA DE COLORES -- lo que falta llenar
// =============================================================================
//
// Los valores estan en index.css; aca solo se los nombra.

// Los CUATRO colores del stepper, uno por paso, ciclando.
export const PALETA_PASOS = [
  'var(--paleta-1)',
  'var(--paleta-2)',
  'var(--paleta-3)',
  'var(--paleta-4)',
] as const

// Ambar, no rojo: al usuario no le fallo nada todavia, le falta completar.
export const CLASE_FALTANTE =
  'border-alerta bg-alerta/5 ring-1 ring-alerta/35 focus-visible:border-alerta'

// `marcar` lo prende la pantalla solo DESPUES de que el usuario intento seguir: nadie
// quiere ver medio formulario en ambar antes de haberlo tocado.
export function claseFaltante(vacio: boolean, marcar: boolean): string {
  return vacio && marcar ? CLASE_FALTANTE : ''
}

export interface ConfiguracionNavegacion {
  etiquetaSiguiente?: string
  etiquetaAccion?: string
  siguientePaso?: PasoCadena
  requiereValidacion?: boolean
}
