
import type {
  FormAsyncValidateOrFn,
  FormValidateOrFn,
  ReactFormExtendedApi,
} from "@tanstack/react-form"
import type {
  ChecklistTemplateDTO,
  ChecklistTemplateFilaDTO,
  ChecklistTemplateFilaRequestDTO,
  TipoArquitecturaDTO,
} from "@/api/types"

export const ACCIONES = ["crear", "actualizar", "consultar"] as const

export type Accion = (typeof ACCIONES)[number]

// Las tres columnas string de IMPL_COMPONENTE (todas VARCHAR(100) NOT NULL en la tabla
// real). El id lo pone el backend: es null mientras la fila no se inserto.
export interface ComponenteEditable {
  id: number | null
  nombre: string
  version: string
  descripcion: string
}

export const COMPONENTE_VACIO: ComponenteEditable = {
  id: null,
  nombre: "",
  version: "",
  descripcion: "",
}

// REGLA DE NEGOCIO: una fila cuenta solo si tiene las tres columnas. Son NOT NULL en la
// tabla, asi que una a medio llenar no se puede guardar. Mismo criterio que usa
// SolNImplantacionServiceImpl.exigirAlMenosUnComponente() del lado del backend.
export function componenteValido(c: ComponenteEditable): boolean {
  return c.nombre.trim() !== "" && c.version.trim() !== "" && c.descripcion.trim() !== ""
}

// Las columnas EDITABLES de un componente (el id no se edita: lo pone el backend). Los
// editores 1:N de esta carpeta cambian por nombre de campo, no por posicion, que es lo
// que permite que una fila tenga mas de una columna.
export type CampoComponente = Exclude<keyof ComponenteEditable, "id">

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

export const CAMPOS_VACIOS: CamposFormulario = {
  estadoId: "",
  sistemaId: "",
  responsableProyectoId: "",
  responsableDesarrolloId: "",
  responsableImplantacionId: "",
  ambienteId: "",
  proyecto: "",
  version: "",
  descripcion: "",
  fechaPlanteada: "",
  fechaReal: "",
}

// El tipo del objeto que devuelve useForm() para ESTE formulario -- lo que reciben por prop
// los Campo* que pintan campos (CampoCatalogo, CampoResponsables, CampoDatosProyecto,
// CampoRegistroSol).
//
// Va ACA y no se deriva del hook A PROPOSITO. Antes era
// SolImplantacionFormApi["form"], o sea ReturnType<typeof useSolImplantacionForm>["form"]:
// para contestar que es "form", TypeScript tenia que inferir el objeto de ~90 claves que
// devuelve el hook recorriendo sus 1.100 lineas. Eso trae dos problemas:
//
//   1. Un ciclo de tipos. El dia que el hook importe cualquier cosa de un Campo* (o del
//      barril index.ts, que exporta los dos), TS tiene que calcular el tipo mientras lo
//      esta calculando y lo colapsa: el error que sale es "form no existe en
//      SolImplantacionFormApi", en el componente y no donde esta el problema.
//   2. Cualquier error adentro del hook invalida el tipo ENTERO, y los errores aparecen
//      en los cuatro Campo* en vez de en la linea que esta mal.
//
// Este archivo no importa nada del hook, asi que no puede ciclar nunca.
//
// Los diez parametros del medio son los validadores. OJO: NO son "undefined". useForm() se
// llama solo con defaultValues, asi que no hay nada de donde inferirlos y TypeScript los
// resuelve a su CONSTRAINT -- "undefined | FormValidateOrFn<T>" para los sincronicos y
// "undefined | FormAsyncValidateOrFn<T>" para los asincronicos (ver la firma de useForm en
// @tanstack/react-form/dist/esm/useForm.d.ts, donde ninguno tiene default). Ponerlos en
// "undefined" pelado compila contra los Campo* pero revienta en FormularioImplantaciones,
// que es quien pasa el form de verdad: TS2322, "FormValidateFn no es asignable a undefined".
//
// El "unknown" final es TSubmitMeta.
export type FormImplantacion = ReactFormExtendedApi<
  CamposFormulario,
  FormValidateOrFn<CamposFormulario> | undefined, // TOnMount
  FormValidateOrFn<CamposFormulario> | undefined, // TOnChange
  FormAsyncValidateOrFn<CamposFormulario> | undefined, // TOnChangeAsync
  FormValidateOrFn<CamposFormulario> | undefined, // TOnBlur
  FormAsyncValidateOrFn<CamposFormulario> | undefined, // TOnBlurAsync
  FormValidateOrFn<CamposFormulario> | undefined, // TOnSubmit
  FormAsyncValidateOrFn<CamposFormulario> | undefined, // TOnSubmitAsync
  FormValidateOrFn<CamposFormulario> | undefined, // TOnDynamic
  FormAsyncValidateOrFn<CamposFormulario> | undefined, // TOnDynamicAsync
  FormAsyncValidateOrFn<CamposFormulario> | undefined, // TOnServer
  unknown
>

// ◽ RESUMEN
export const CORTE_ESCRITORIO = "(min-width: 1024px)"

// ◽ RESUMEN
export const PANEL_RESUMEN = {
  defecto: "280px",
  minimo: "220px",
  maximo: "420px",
  colapsado: "0px",
} as const

// ◽ RESUMEN

export function aInputDatetime(iso: string | null): string {
  return iso ? iso.slice(0, 16) : ""
}

// 📌 PASOS DINAMICOS -- NUCLEO: cuantos pasos hay, cuales y como se llaman, segun accion
// y ambiente.
//
// El flujo es LINEAL y de UNA sola solicitud: todo cuelga de un id_implantacion, igual que
// en el modelo real (IMPL_CHECKLIST, IMPL_PRUEBAS, IMPL_DOCUMENTO, IMPL_AVISO_VERSIONES e
// IMPL_VOBO apuntan todas a SOL_N_IMPLANTACION). No hay cadena primaria -> secundaria ->
// universidad: eso no existe del otro lado.
//
//     registro -> [confirmacion] -> checklist -> pruebas -> [documentacion -> vobo]
//
// Los dos ULTIMOS pasos son solo de PRODUCCION. Cualquier otro ambiente (desarrollo, QA,
// preproduccion...) llega hasta pruebas: ahi no se firma documentacion ni Vo.Bo., asi que
// pedirlos dejaba el stepper con dos pasos que nunca se podian completar.
//
// 📌 PASOS DINAMICOS: el id de cada paso -- nunca su numero.
export type PasoCadena =
  | "elegir-solicitud"
  | "registro"
  | "confirmacion"
  | "checklist"
  | "pruebas"
  | "documentacion"
  | "vobo"

// 📌 PASOS DINAMICOS: la lista de pasos del flujo actual. "esProduccion" sale del ambiente
// elegido y es lo UNICO que agrega los dos pasos finales.
export function pasosDe(accion: Accion | null, esProduccion: boolean): PasoCadena[] {
  if (accion === null) return []

  // Checklist y pruebas van en todos los ambientes; documentacion y Vo.Bo. solo en
  // produccion.
  const cierre: PasoCadena[] = esProduccion ? ["documentacion", "vobo"] : []

  // Crear arranca en el registro y confirma el alta antes de seguir; actualizar y
  // consultar son lo mismo, salvo que empiezan eligiendo cual solicitud se toca y no
  // tienen nada que confirmar.
  if (accion === "crear") {
    return ["registro", "confirmacion", "checklist", "pruebas", ...cierre]
  }
  return ["elegir-solicitud", "registro", "checklist", "pruebas", ...cierre]
}

// 📌 PASOS DINAMICOS: produccion se reconoce por NOMBRE, no por id: los ids del catalogo
// cambian de base en base, el nombre es el que significa algo. Sin acento y en minusculas
// para que "Producción", "PRODUCCION" y "produccion" entren igual.
export function esAmbienteProduccion(nombre: string | undefined): boolean {
  if (nombre === undefined) return false
  const normalizado = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
  return normalizado.includes("produccion") && !normalizado.includes("preproduccion")
}

// 📌 PASOS DINAMICOS: la etiqueta de cada paso, por accion.
const ETIQUETAS: Record<Accion, Partial<Record<PasoCadena, string>>> = {
  crear: {
    registro: "Registro de la solicitud",
    confirmacion: "Confirmación del alta",
    checklist: "Checklist",
    pruebas: "Pruebas",
    documentacion: "Documentación",
    vobo: "Vo.Bo.",
  },
  actualizar: {
    "elegir-solicitud": "Elegir solicitud",
    registro: "Registro de la solicitud",
    checklist: "Checklist",
    pruebas: "Pruebas",
    documentacion: "Documentación",
    vobo: "Vo.Bo.",
  },
  consultar: {
    "elegir-solicitud": "Elegir solicitud",
    registro: "Registro de la solicitud",
    checklist: "Checklist",
    pruebas: "Pruebas",
    documentacion: "Documentación",
    vobo: "Vo.Bo.",
  },
}

// 📌 PASOS DINAMICOS
export function etiquetaPaso(accion: Accion | null, indice: number, esProduccion: boolean): string {
  if (accion === null) return ""
  const paso = pasosDe(accion, esProduccion)[indice]
  if (paso === undefined) return ""
  return ETIQUETAS[accion][paso] ?? ""
}

// 📌 PASOS DINAMICOS
export function totalPasos(accion: Accion | null, esProduccion: boolean): number {
  return pasosDe(accion, esProduccion).length
}

// Los tres pasos que el VoBo mide, en el mismo orden que las columnas de IMPL_VOBO.
export const PASOS_VOBO = ["checklist", "pruebas", "documentacion"] as const


export interface ChecklistItemEditable {
  id: number | null
  estadoId: string
  responsableId: string
  seccion: string
  actividad: string
  descripcion: string
  conexion: string
  comentario: string
}

export const CHECKLIST_ITEM_VACIO: ChecklistItemEditable = {
  id: null,
  estadoId: "",
  responsableId: "",
  seccion: "",
  actividad: "",
  descripcion: "",
  conexion: "",
  comentario: "",
}

// 📋 PLANTILLAS DE CHECKLIST: lo que CampoRegistroChecklist necesita para ofrecerlas. Es UNO
// para toda la pantalla: "guardar" recibe las filas del checklist que lo llama.
export type PlantillasChecklistApi = {
  query: { data: ChecklistTemplateDTO[] | undefined; isLoading: boolean }
  // Las plantillas se agrupan por tipo de arquitectura, asi que guardar una exige elegir
  // cual: es parte de su identidad, no un dato suelto.
  arquitecturas: TipoArquitecturaDTO[]
  guardar: (nombre: string, tipoArquitecturaId: string, items: ChecklistItemEditable[]) => void
  guardando: boolean
  error: string | null
  guardada: string | null
}

// Plantilla -> filas editables. Antes recibia tambien un "nivel" y se quedaba solo con las
// filas de esa etapa de la cadena (una plantilla traia las de los 3 niveles juntas); sin
// etapas, TODAS las filas de la plantilla entran. Estado y responsable arrancan vacios igual
// que una fila nueva, y el id en null hace que salgan como POST.
export function checklistDesdePlantilla(
  filas: ChecklistTemplateFilaDTO[],
): ChecklistItemEditable[] {
  return filas
    .map((fila) => ({
      ...CHECKLIST_ITEM_VACIO,
      seccion: fila.seccion,
      actividad: fila.actividad,
      descripcion: fila.descripcion,
      conexion: fila.conexion,
      comentario: fila.comentario ?? "",
    }))
}

// Filas editables -> filas de plantilla. Descarta las filas en blanco con el MISMO criterio
// que guardarPanelesNivel() (seccion y actividad vacias), para que lo que se guarda como
// plantilla sea exactamente lo que se guardaria como checklist.
export function plantillaDesdeChecklist(
  items: ChecklistItemEditable[],
): ChecklistTemplateFilaRequestDTO[] {
  return items
    .filter((item) => item.seccion.trim() !== "" || item.actividad.trim() !== "")
    .map((item) => ({
      seccion: item.seccion,
      actividad: item.actividad,
      descripcion: item.descripcion,
      conexion: item.conexion,
      comentario: item.comentario.trim() === "" ? null : item.comentario,
    }))
}

export interface PruebaItemEditable {
  id: number | null
  tipoPruebaId: string
  estadoId: string
  ruta: string
  alcance: string
  resultado: string
  comentario: string
}

export const PRUEBA_ITEM_VACIO: PruebaItemEditable = {
  id: null,
  tipoPruebaId: "",
  estadoId: "",
  ruta: "",
  alcance: "",
  resultado: "",
  comentario: "",
}

export interface DocumentoEditable {
  completo: boolean
  comentario: string
}

export const DOCUMENTO_VACIO: DocumentoEditable = { completo: false, comentario: "" }

export interface AvisoVersionEditable {
  reporte: string
}

export const AVISO_VERSION_VACIO: AvisoVersionEditable = { reporte: "" }

// =============================================================================
// 🎨 PALETA DE COLORES -- lo que falta llenar
// =============================================================================
//
// Los valores estan en index.css (bloque PALETA DE COLORES); aca solo se los nombra. Las
// clases del estado "falta esto" viven en UN solo lugar y no repetidas en cada Campo*,
// para que marcar un campo vacio se vea siempre igual.

// Los CUATRO colores del stepper, uno por paso, ciclando. No son --paleta-1..4 en orden:
// la 3 es el hielo, que en claro es una superficie y como color de paso sobre blanco no se
// veria. Estos cuatro son los que tienen tinta suficiente para leerse solos.
export const PALETA_PASOS = [
  "var(--paleta-2)", // teal       -- el principal abre
  "var(--paleta-1)", // ambar
  "var(--paleta-4)", // azul acero
  "var(--paleta-5)", // tierra
] as const

// Ambar, no rojo: al usuario no le fallo nada todavia, le falta completar.
export const CLASE_FALTANTE =
  "border-alerta bg-alerta/5 ring-1 ring-alerta/35 focus-visible:border-alerta"

// `marcar` lo prende el formulario solo DESPUES de que el usuario intento seguir: nadie
// quiere ver medio formulario en ambar antes de haberlo tocado.
export function claseFaltante(vacio: boolean, marcar: boolean): string {
  return vacio && marcar ? CLASE_FALTANTE : ""
}
