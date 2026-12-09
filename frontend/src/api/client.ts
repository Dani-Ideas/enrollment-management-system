import axios, { type AxiosRequestConfig } from "axios";
import type {
  CatalogosGeneralesDto,
  CatResponsableDto,
  CatSistemaDto,
  CatTipoArquitecturaDto,
  CatTipoSistemaUsoDto,
  CatEstadoDto,
  CatComponenteDto,
  CatAmbienteDto,
  CatTipoPruebaDto,
  SolNImplantacionDto,
  SolNImplantacionRequestDto,
  SolNImplantacionConComponentesDto,
  SolNImplantacionConComponentesRequestDto,
  SolNImplantacionAvisoVersionesUpdateDto,
  SolNImplantacionAvisoVersionesDto,
  SolNImplantacionChecklistDto,
  SolNImplantacionChecklistRequestDto,
  SolNImplantacionDocumentoDto,
  SolNImplantacionPruebasRequestIdDto,
  SolNImplantacionPruebasDto,
  SolNImplantacionPruebasRequestDto,
  SolNImplantacionResultadoDto,
  SolNImplantacionResultadoRequestDto,
  SolNImplantacionVOBODto,
  SolNImplantacionVOBORequestDto,
  SolRImplantacionChecklistTemplateDto,
} from './types'
const API_BASE = "/portal-gdso-des/api";
const V2 = "/v2";

const axiosClient = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});
// control de rutas
const RUTAS = {
  // Catálogos Generales
  responsable: '/responsable',
  sistema: '/sistema',
  estado: '/estado',
  ambientes: '/ambientes',
  catalogos: '/catalogos',
  tipoSistemasUso: '/tiposistemasuso',
  tipoArquitectura: '/tipoarquitectura',
  templates: '/templates',
  componente: '/componete', // Nota: Coincide con el backend (posible typo en backend)

  // Solicitudes de Implantación
  solicitudesImplantacion: '/solicitudesImplantacion',
  solicitudesImplChecklistTemplates: '/solicitudesImplChecklistTemplates',
  solicitudesImplChecklist: '/solicitudesImplChecklist',
  solicitudesImplDocumento: '/solicitudesImplDocumento',
  solicitudesImplResultado: '/solicitudesImplResultado',
  solicitudesImplAvisoVersiones: '/solicitudesImplAvisoVersiones',
  solicitudesImplVOBO: '/solicitudesImplVOBO',

  // Solicitudes de Nueva Implantación
  solicitudesNImplDocumento: '/solicitudesNImplDocumento',
  solicitudesNImplPruebas: '/solicitudesNImplPruebas',
} as const
// control de errores
function parseErrorBody(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (typeof body === "object" && body !== null) {
      const valores = Object.values(body as Record<string, unknown>);
      if (valores.length > 0) {
        return valores.join(", ");
      }
    }
    if (error.response) {
      return `${error.response.status} ${error.response.statusText}`;
    }
    return error.message;
  }
  return error instanceof Error ? error.message : String(error);
}
// uso de axios
async function request<T>(path: string, config?: AxiosRequestConfig): Promise<T> {
  try {
    const response = await axiosClient.request<T>({ url: path, ...config });
    return response.data;
  } catch (error) {
    throw new Error(parseErrorBody(error));
  }
}
export const CATALOGOS_GENERALES_QUERY = {
  queryKey: ["catalogos-generales"] as const,
  queryFn: fetchCatalogosGenerales,
  staleTime: 'static',
} as const;
// GET /api/v2/catalogos
export function fetchCatalogosGenerales(): Promise<CatalogosGeneralesDto> {
  return request<CatalogosGeneralesDto>(`${V2}${RUTAS.catalogos}`);
}
// GET /api/v2/solicitudesImplantacion
export function fetchSolicitudesImplantacion(): Promise<SolNImplantacionDto[]> {
  return axiosClient
    .get<SolNImplantacionDto[]>(`${V2}${RUTAS.solicitudesImplantacion}`)
    .then((res) => res.data);
}

// GET /api/v2/solicitudesImplantacion/{id}
export function fetchSolicitudImplantacion(id: number): Promise<SolNImplantacionDto> {
  return axiosClient
    .get<SolNImplantacionDto>(`${V2}${RUTAS.solicitudesImplantacion}/${id}`)
    .then((res) => res.data);
}

// GET /api/v2/solicitudesImplantacion/{id}/detalle
export function fetchSolicitudImplantacionConComponete(id: number): Promise<SolNImplantacionConComponentesDto> {
  return axiosClient
    .get<SolNImplantacionConComponentesDto>(`${V2}${RUTAS.solicitudesImplantacion}/${id}/detalle`) // Marcador para cambio, la ruta no debe de estar harcodeada
    .then((res) => res.data);
}

// POST api/v2/solicitudesImplantacion
export function createSolicitudImplantacion(solicitud: SolNImplantacionInput): Promise<SolNImplantacionDto> {
  return axiosClient
    .post<SolNImplantacionDto>(`${V2}${RUTAS.solicitudesImplantacion}`, solicitud)
    .then((res) => res.data);
}

// PUT /api/v2/solicitudesImplantacion
export function updateSolicitudImplantacion(id: number, solicitud: SolNImplantacionConComponentesRequestDto): Promise<SolNImplantacionConComponentesRequestDto> {
  return axiosClient
    .put<SolNImplantacionConComponentesRequestDto>(`${V2}${RUTAS.solicitudesImplantacion}/${id}`, solicitud)
    .then((res) => res.data);
}

/**
 * GET /api/v2/catalogos-generales
 * Obtiene TODOS los catálogos en una sola petición
 */
export type EstadoInput = Omit<CatEstadoDto, "idEstado">;
export type ComponenteInput = Omit<CatComponenteDto, "id">;
export type SolNImplantacionInput = Omit<SolNImplantacionRequestDto, "idImplantacion">;

export function fetchResponsables(): Promise<CatResponsableDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatResponsable ?? []);
}

export function fetchSistemas(): Promise<CatSistemaDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatSistema ?? []);
}

export function fetchEstados(): Promise<CatEstadoDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatEstado ?? []);
}

export function fetchAmbientes(): Promise<CatAmbienteDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatAmbiente ?? []);
}

export function fetchComponentes(): Promise<CatComponenteDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatComponente ?? []);
}

export function fetchTipoArquitecturas(): Promise<CatTipoArquitecturaDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatTipoArquitectura ?? []);
}

export function fetchTipoSistemaUsos(): Promise<CatTipoSistemaUsoDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatTipoSistemaUso ?? []);
}

export function fetchTipoPruebas(): Promise<CatTipoPruebaDto[]> {
  return fetchCatalogosGenerales().then((data) => data.lstCatTipoPrueba ?? [])
}

export function fetchResponsable(id: number): Promise<CatResponsableDto> {
  return axiosClient
    .get<CatResponsableDto>(`${V2}${RUTAS.responsable}/${id}`)
    .then((res) => res.data);
}

export function fetchSistema(id: number): Promise<CatSistemaDto> {
  return axiosClient
    .get<CatSistemaDto>(`${V2}${RUTAS.sistema}/${id}`)
    .then((res) => res.data);
}

export function fetchEstado(id: number): Promise<CatEstadoDto> {
  return axiosClient
    .get<CatEstadoDto>(`${V2}${RUTAS.estado}/${id}`)
    .then((res) => res.data);
}

export function fetchAmbiente(id: number): Promise<CatAmbienteDto> {
  return axiosClient
    .get<CatAmbienteDto>(`${V2}${RUTAS.ambientes}/${id}`)
    .then((res) => res.data);
}

export function fetchImplantaciones(): Promise<SolNImplantacionDto[]> {
  return fetchSolicitudesImplantacion();
}

export function fetchImplantacion(id: number): Promise<SolNImplantacionDto> {
  return fetchSolicitudImplantacion(id);
}

export function crearImplantacionConComponentes(
  dto: SolNImplantacionConComponentesRequestDto
): Promise<SolNImplantacionConComponentesDto> {
  return request<SolNImplantacionConComponentesDto>(
    `${V2}${RUTAS.solicitudesImplantacion}`,
    { method: "POST", data: dto }
  );
}

export function actualizarImplantacion(
  id: number,
  dto: SolNImplantacionConComponentesRequestDto,
): Promise<SolNImplantacionConComponentesRequestDto> {
  return updateSolicitudImplantacion(id, dto)
}
// endpoints para el el flujo de implantacion

/**
 * GET /api/v2/solicitudesImplAvisoVersiones/{id}
 */

export function consultarSolicitudesImplAvisoVersiones(id: number): Promise<SolNImplantacionAvisoVersionesDto>{
  return axiosClient.get<SolNImplantacionAvisoVersionesDto>(`${V2}${RUTAS.solicitudesImplAvisoVersiones}/${id}`)
    .then((res) => res.data);
}

/**
 * PUT /api/v2/solicitudesImplAvisoVersiones
 */
export function actualizarSolicitudesImplAvisoVersiones(solicitud: SolNImplantacionAvisoVersionesUpdateDto): Promise<SolNImplantacionAvisoVersionesDto> {
  return axiosClient
      .put<SolNImplantacionAvisoVersionesDto>(`${V2}${RUTAS.solicitudesImplAvisoVersiones}`, solicitud)
      .then((res) => res.data);
}

/**
 * GET	/api/v2/solicitudesImplChecklist/{id}
 * */
export function consultaImplChecklistPorId(id: number,): Promise<SolNImplantacionChecklistDto> {
  return axiosClient.get<SolNImplantacionChecklistDto>(`${V2}${RUTAS.solicitudesImplChecklist}/${id}`).then((res) => res.data);
}

/**
 *  POST	/api/v2/solicitudesImplChecklist/
 * */
export function crearImplChecklistPorId(
  solicitud: SolNImplantacionChecklistRequestDto,
): Promise<SolNImplantacionChecklistDto> {
  return axiosClient
    .post<SolNImplantacionChecklistDto>(
      `${V2}${RUTAS.solicitudesImplChecklist}`,
      solicitud,
    )
    .then((res) => res.data);
}

/**
 * PUT /api/v2/solicitudesImplChecklist/{id}
 * */
export function actualizarImplChecklistPorId(id: number, solicitud: SolNImplantacionChecklistRequestDto): Promise<SolNImplantacionChecklistDto>{
  return axiosClient.put<SolNImplantacionChecklistDto>(`${V2}${RUTAS.solicitudesImplChecklist}/${id}`, solicitud)
      .then((res) => res.data);
}

/**
 * DELETE /api/v2/solicitudesImplChecklist/{id}
 * */
export  function eliminarImplChecklistPorId(id:number):Promise<boolean>{
  return axiosClient.delete<boolean>(`${V2}${RUTAS.solicitudesImplChecklist}/${id}`).then((res) => res.data);
}

/**
 *  GET	/api/v2/solicitudesNImplDocumento/{id}
 * */
export  function consultarSolNImplantacionDocumento(id: number): Promise<SolNImplantacionDocumentoDto> {
  return axiosClient.get<SolNImplantacionDocumentoDto>(`${V2}${RUTAS.solicitudesNImplDocumento}/${id}`)
    .then((res) => res.data);
}
/**
 *  PUT	/api/v2/solicitudesNImplDocumento/{id}
 * */
export function actualizarSolNImplantacionDocumento(id: number, solicitud: SolNImplantacionDocumentoDto): Promise<SolNImplantacionDocumentoDto>{
  return axiosClient.put<SolNImplantacionDocumentoDto>(`${V2}${RUTAS.solicitudesNImplDocumento}/${id}`, solicitud)
      .then((res) => res.data);
}
/**
 *  GET	/api/v2/solicitudesNImplPruebas/consultar/
 * */
export function consultarSolNImplantacionDocumentoPorImplantacion(solicitud: SolNImplantacionPruebasRequestIdDto): Promise<SolNImplantacionDocumentoDto> {
  return axiosClient.post<SolNImplantacionDocumentoDto>(`${V2}${RUTAS.solicitudesNImplPruebas}/consultar/`, solicitud)
    .then((res) => res.data);
}

/**
 *  POST /api/v2/solicitudesNImplPruebas/
 * */
export function crearSolNImplantacionPruebas(solicitud: SolNImplantacionPruebasRequestDto):Promise<SolNImplantacionPruebasDto>{
  return axiosClient.post<SolNImplantacionPruebasDto>(`${V2}${RUTAS.solicitudesNImplPruebas}`, solicitud)
      .then((res) => res.data);
}

/**
 *  GET	/api/v2/solicitudesImplResultado/{id}
 * */
export function consultarImplantacionResultadoPorId(id: number): Promise<SolNImplantacionResultadoDto[]> {
  return axiosClient.get<SolNImplantacionResultadoDto[]>(`${V2}${RUTAS.solicitudesImplResultado}/${id}`)
    .then((res) => res.data)
}

// POST /api/v2/solicitudesImplResultado/
export function createImplResultados(dto: SolNImplantacionResultadoRequestDto): Promise<SolNImplantacionResultadoDto> {
  return axiosClient
      .post<SolNImplantacionResultadoDto>(`${V2}${RUTAS.solicitudesImplResultado}`, dto)
      .then((res) => res.data);
}

// PUT /api/v2/solicitudesImplResultado/{id}
export function updateImplResultadosPorId(id: number, dto: SolNImplantacionResultadoRequestDto): Promise<SolNImplantacionResultadoDto> {
  return axiosClient
      .put<SolNImplantacionResultadoDto>(`${V2}${RUTAS.solicitudesImplResultado}/${id}`, dto)
      .then((res) => res.data);
}
// GET /api/v2/solicitudesImplVOBO/{id}
export function fetchSolNImplVOBOPorId(id: number): Promise<SolNImplantacionVOBODto> {
  return axiosClient.get<SolNImplantacionVOBODto>(`${V2}${RUTAS.solicitudesImplVOBO}/${id}`)
      .then((res) => res.data);
}

// PUT /api/v2/solicitudesImplVOBO/{id}
export function updateSolNImplVOBOPorId(
    id: number,
    dto: SolNImplantacionVOBORequestDto
): Promise<SolNImplantacionVOBODto> {
  return axiosClient
      .put<SolNImplantacionVOBODto>(`${V2}${RUTAS.solicitudesImplVOBO}/${id}`, dto)
      .then((res) => res.data);
}

// GET /api/v2/solicitudesImplChecklistTemplates/{id}
export function fetchSolNImplChecklistTemplPorId(id: number,): Promise<SolRImplantacionChecklistTemplateDto> {
  return axiosClient.get<SolRImplantacionChecklistTemplateDto>(`${V2}${RUTAS.solicitudesImplChecklistTemplates}/${id}`,)
    .then((res) => res.data)
}

//  Falta este endpoint
