// Espejo a mano de los DTOs del backend, organizado por la tabla real a la que corresponde
// cada uno. Es la UNICA capa que habla el idioma del servidor: de acá para arriba el front
// dice "implantación" y "componente".
//
// Dos cosas a tener claras al leerlo:
//
//  1. Los NOMBRES DE LOS CAMPOS son los que viajan en el JSON. Aunque el tipo se llame
//     ComponenteDTO, el campo sigue siendo "componentes" mientras el backend
//     lo mande así: cambiarlo acá no renombra nada del otro lado, rompe el parseo.
//  2. Lo marcado como PUENTE existe solo porque el backend todavía lo pide o lo manda, y no
//     tiene lugar en el modelo real (SOL_N_IMPLANTACION + IMPL_*). Cuando el backend se
//     alinee, se borran de acá y de ningún otro lado.

// =============================================================================
// Catálogos  (CAT_ESTADO, CAT_SISTEMA, CAT_RESPONSABLE, CAT_AMBIENTE,
//             CAT_ETAPA_IMPLANTACION, CAT_TIPO_PRUEBA, CAT_TIPO_ARQUITECTURA)
// =============================================================================

export interface EstadoDTO {
  id: number;
  estado: string;
}

export interface SistemaDTO {
  id: number;
  nombre: string;
}

export interface ResponsableDTO {
  id: number;
  nombreLargo: string;
}

export interface AmbienteDTO {
  id: number;
  nombre: string;
}

export interface EtapaImplantacionDTO {
  id: number;
  nombre: string;
  orden: number;
}

export interface TipoPruebaDTO {
  id: number;
  nombre: string;
}

// 📋 PLANTILLAS DE CHECKLIST: CAT_TIPO_ARQUITECTURA, por acá se agrupan.
export interface TipoArquitecturaDTO {
  id: number;
  nombre: string;
}

// Todos los catálogos en UNA sola respuesta (GET /catalogos-inscripcion). En el proyecto
// real este bundle se llama CATALOGOS_GENERALES.
export interface CatalogosGeneralesDTO {
  estados: EstadoDTO[];
  sistemas: SistemaDTO[];
  responsables: ResponsableDTO[];
  ambientes: AmbienteDTO[];
  etapas: EtapaImplantacionDTO[];
  tiposPrueba: TipoPruebaDTO[];
  tiposArquitectura: TipoArquitecturaDTO[];
}

// =============================================================================
// SOL_N_IMPLANTACION  -- la solicitud. Todo lo de abajo cuelga de su id.
// =============================================================================

export interface ImplantacionDTO {
  id: number;
  estado: string;
  sistema: string;
  responsableProyecto: string;
  responsableDesarrollo: string;
  responsableImplantacion: string;
  ambiente: string;
  proyecto: string;
  version: string;
  descripcion: string | null;
  fechaInscripcionPlanteada: string;
  fechaInscripcionReal: string | null;
  // PUENTE: restos de la cadena primaria/secundaria/universidad, que en el modelo real no
  // existe. El backend los sigue mandando; el front solo los muestra donde ya estaban.
  etapa: string;
  solicitudAnteriorId: number | null;
}

export interface ImplantacionRequestDTO {
  estado: number;
  sistema: number;
  responsableProyecto: number;
  responsableDesarrollo: number;
  responsableImplantacion: number;
  ambiente: number;
  proyecto: string;
  version: string;
  descripcion: string | null;
  fechaInscripcionPlanteada: string;
  fechaInscripcionReal: string | null;
  // PUENTE: el backend los exige (@NotNull). El front manda siempre la etapa de orden 1 y
  // solicitudAnterior en null, porque ya no modela cadena.
  etapa: number;
  solicitudAnterior: number | null;
}

// Forma de solo lectura para las vistas de detalle (no es un endpoint: la arma el front
// con los campos cargados, para previsualizar antes de crear).
export type ImplantacionVistaDTO = Omit<ImplantacionDTO, "etapa" | "solicitudAnteriorId">;

// =============================================================================
// Componentes  -- hoy viajan como "componentes"
// =============================================================================
//
// OJO: esta forma NO es la de la tabla real de componentes, que todavía no tenemos.
// Hoy es un id y una descripción, que es lo que sirve IMPL_COMPONENTE. Cuando
// llegue el DDL real, los campos nuevos entran acá y en ComponenteEditable.

export interface ComponenteDTO {
  id: number;
  implantacionId: number;
  nombre: string;
  version: string;
  descripcion: string;
}

export interface ComponenteRequestDTO {
  id: number | null;
  nombre: string;
  version: string;
  descripcion: string;
}

// La solicitud con sus componentes: lo que devuelve el POST y el PUT.
export interface ImplantacionConComponentesDTO {
  solicitud: ImplantacionDTO;
  componentes: ComponenteDTO[];
}

export interface ImplantacionConComponentesRequestDTO {
  solicitud: ImplantacionRequestDTO;
  componentes?: ComponenteRequestDTO[];
}

// =============================================================================
// IMPL_CHECKLIST
// =============================================================================

export interface ChecklistItemDTO {
  id: number;
  solicitudId: number;
  estado: string;
  responsable: string;
  seccion: string;
  actividad: string;
  descripcion: string;
  conexion: string;
  comentario: string | null;
  // La etapa es de la FILA, no de la solicitud (id_etapa_implantacion en IMPL_CHECKLIST).
  etapa: string;
}

export interface ChecklistItemRequestDTO {
  estado: number;
  responsable: number;
  seccion: string;
  actividad: string;
  descripcion: string;
  conexion: string;
  comentario: string | null;
}

// =============================================================================
// Plantillas de checklist  (SOL_N_INSCRIPCION_CHECKLIST_TEMPLATE)
// =============================================================================
//
// 📋 Preset global: no cuelga de ninguna solicitud. Se identifica por NOMBRE + TIPO DE
// ARQUITECTURA (la PK real, junto con el orden de cada fila), y cada fila dice a qué etapa
// aplica. Estado y responsable NO vienen de la plantilla: son ids de catálogo y cambian de
// base en base, así que los sigue eligiendo el usuario.

export interface ChecklistTemplateFilaDTO {
  etapa: string;
  // El ORDEN de la etapa, no su id: es estable entre bases y por él se filtran las filas.
  etapaOrden: number;
  seccion: string;
  actividad: string;
  descripcion: string;
  conexion: string;
  comentario: string | null;
}

export interface ChecklistTemplateDTO {
  nombre: string;
  tipoArquitecturaId: number;
  tipoArquitectura: string;
  filas: ChecklistTemplateFilaDTO[];
}

export interface ChecklistTemplateFilaRequestDTO {
  etapa: number;
  seccion: string;
  actividad: string;
  descripcion: string;
  conexion: string;
  comentario: string | null;
}

export interface ChecklistTemplateRequestDTO {
  nombre: string;
  tipoArquitectura: number;
  filas: ChecklistTemplateFilaRequestDTO[];
}

// =============================================================================
// IMPL_PRUEBAS  -- PK compuesta (id_implantacion, id_tipo_prueba) en el modelo real
// =============================================================================

export interface PruebaDTO {
  id: number;
  solicitudId: number;
  tipoPrueba: string;
  estado: string;
  ruta: string;
  alcance: string;
  resultado: string;
  comentario: string;
}

export interface PruebaRequestDTO {
  tipoPrueba: number;
  estado: number;
  ruta: string;
  alcance: string;
  resultado: string;
  comentario: string;
}

// =============================================================================
// IMPL_DOCUMENTO  (1:1)
// =============================================================================

export interface DocumentoDTO {
  id: number;
  solicitudId: number;
  completo: boolean;
  comentario: string;
}

export interface DocumentoRequestDTO {
  completo: boolean;
  comentario: string;
}

// =============================================================================
// IMPL_AVISO_VERSIONES  (1:1)
// =============================================================================

export interface AvisoVersionDTO {
  id: number;
  solicitudId: number;
  reporte: string;
}

export interface AvisoVersionRequestDTO {
  reporte: string;
}

// =============================================================================
// IMPL_VOBO  (1:1) -- lo calcula el backend, no se edita
// =============================================================================

export interface VoBoDTO {
  solicitudId: number;
  pruebas: boolean;
  checklist: boolean;
  documentacion: boolean;
}

// =============================================================================
// La implantación COMPLETA: GET /solicitudes/{id} trae todo de una
// =============================================================================

export interface ImplantacionCompletaDTO {
  solicitud: ImplantacionDTO;
  checklist: ChecklistItemDTO[];
  pruebas: PruebaDTO[];
  documento: DocumentoDTO | null;
  avisoVersiones: AvisoVersionDTO | null;
  voBo: VoBoDTO | null;
  componentes: ComponenteDTO[];
}
