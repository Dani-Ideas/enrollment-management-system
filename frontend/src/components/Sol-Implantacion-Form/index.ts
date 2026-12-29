// El barrel del wizard. FormularioImplantaciones importa TODO de aca.
export { useSolImplantacionForm } from './useSolImplantacionForm'
export type { SolImplantacionFormApi } from './useSolImplantacionForm'

export { CampoCatalogo } from './CampoCatalogo'
export { CampoResponsables } from './CampoResponsables'
export { CampoDatosProyecto } from './CampoDatosProyecto'
export { CampoRegistroSol } from './CampoRegistroSol'
export { CampoRegistroChecklist } from './CampoRegistroChecklist'
export { CampoRegistroPruebas } from './CampoRegistroPruebas'
export { CampoDocumentacion } from './CampoDocumentacion'
export { CampoImplantacion } from './CampoImplantacion'
export { CampoImportacionDocumentos } from './CampoImportacionDocumentos'
export { useImportacionDocumentos } from './useImportacionDocumentos'
export type { EstadoImportacion, FilaEnRevision } from './useImportacionDocumentos'
export { CampoAvisoVersiones } from './CampoAvisoVersiones'
export { CampoVistoBueno } from './CampoVistoBueno'
export { CampoVoBo } from './CampoVoBo'
export { CampoSelect } from './CampoSelect'
export type { CampoSelectFiltros } from './CampoSelect'
export { CampoVistaDetalle } from './CampoVistaDetalle'
export { DetalleImplantacion } from './DetalleImplantacion'
export { PasosNavegacion } from './PasosNavegacion'
export { ResumenImplantacionCadena } from './ResumenImplantacionCadena'
export { BotonGuardarPaso } from './BotonGuardarPaso'

// El editor de componentes se llama SolNImplantacionComponente en su archivo y
// CampoComponentes para el resto de la pantalla, como todos los demas Campo*.
export {
  SolNImplantacionComponente,
  CampoComponentes,
} from './SolNImplantacionComponente'

export * from './types'

// 📧 CORREOS DE AVISO
export { CampoCorreoAviso } from './CampoCorreoAviso'
export {
  contextoDelPaso,
  pedidoDeCorreo,
  plantillaCorreo,
  referenciaSolicitud,
  PASOS_CON_CORREO,
  PLANTILLAS,
  PLANTILLA_POR_DEFECTO,
} from './plantillasCorreo'
export type {
  ContextoPaso,
  ContextoSolicitud,
  DatosPasos,
  PlantillaId,
} from './plantillasCorreo'
