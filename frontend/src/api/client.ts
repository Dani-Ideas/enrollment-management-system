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
  SolNImplantacionAvisoVersionesRequestDto,
  SolNImplantacionChecklistDto,
  SolNImplantacionChecklistRequestDto,
  SolNImplantacionDocumentoDto,
  SolNImplantacionDocumentoRequestDto,
  SolNImplantacionPruebasRequestIdDto,
  SolNImplantacionPruebasDto,
  SolNImplantacionPruebasRequestDto,
  SolNImplantacionResultadoDto,
  SolNImplantacionResultadoRequestDto,
  SolNImplantacionVerificacionDto,
  SolNImplantacionVOBODto,
  SolNImplantacionVOBORequestDto,
  SolRImplantacionChecklistTemplateDto,
  CorreoPruebaDto,
  CorreoPruebaRequestDto,
  NotificacionImplantacionDto,
  NotificacionImplantacionRequestDto,
} from './types'
const API_BASE = "/proyecto-debut-des/api";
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

  // ⭐ Lectura del estado completo de la verificación. SOLO GET: el POST/PUT agregado se
  // sacó, cada paso se guarda contra la ruta de su panel.
  // ❗ No es del contrato de producción (es la segunda ruta propia, junto con /correos).
  solicitudesImplVerificacion: '/solicitudesImplVerificacion',

  // Solicitudes de Nueva Implantación
  solicitudesNImplDocumento: '/solicitudesNImplDocumento',
  solicitudesNImplPruebas: '/solicitudesNImplPruebas',

  // 📧 Correos de aviso
  correosImplantacion: '/correos/implantacion',
  correosPrueba: '/correos/prueba',
} as const
// control de errores

// El error que sale de request(): el mensaje legible MAS el codigo HTTP.
//
// El codigo hace falta afuera: sin el, quien recibe el error no puede distinguir "no
// existe" (404) de "se cayo el servidor" (500), y termina reintentando cosas que nunca van
// a funcionar -- que es justo lo que hacia TanStack Query con el Vo.Bo.
export class ErrorHttp extends Error {
  readonly status: number | null

  constructor(mensaje: string, status: number | null) {
    super(mensaje)
    this.name = "ErrorHttp"
    this.status = status
  }
}

export function esStatus(error: unknown, status: number): boolean {
  return error instanceof ErrorHttp && error.status === status
}

function statusDe(error: unknown): number | null {
  return axios.isAxiosError(error) ? (error.response?.status ?? null) : null
}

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
    throw new ErrorHttp(parseErrorBody(error), statusDe(error));
  }
}
// 🚫 AMBIENTES QUE NO SE MUESTRAN.
//
// El catálogo de ambientes se sirve entero desde /v2/catalogos, y la base tiene filas que
// la pantalla no debe ofrecer. Acá se filtran por NOMBRE (sin distinguir mayúsculas ni
// espacios de sobra), que es el único dato estable: el id depende de cómo se cargó la base.
//
// EL FILTRO VA ACÁ, en el fetch de catálogos generales, y no en cada pantalla. Todas las
// listas de ambientes del front cuelgan de CATALOGOS_GENERALES_QUERY, cuyo queryFn es
// justamente fetchCatalogosGenerales, y nadie llama a este fetch desde afuera de este
// archivo. Filtrando una vez acá, el ambiente desaparece de los cinco lugares que lo
// muestran (el menú de solicitudes, el select del formulario, el tablero y el panel) sin
// tocarlos.
//
// Lo que esto NO hace, y conviene saberlo:
//   - una solicitud YA GUARDADA en ese ambiente sigue mostrándolo: viene anidada dentro de
//     /v2/solicitudesImplantacion, no del catálogo;
//   - un POST armado a mano con ese id igual pasa. El backend resuelve el ambiente contra
//     la base (MiniFormAmbMapper.desdeId) y no sabe nada de esta lista. Para cerrarlo de
//     verdad hay que filtrarlo también del lado del servidor.
const AMBIENTES_VEDADOS = ["desarrollo"]

function esAmbienteVedado(nombre: string | null | undefined): boolean {
  if (nombre === null || nombre === undefined) return false
  const normalizado = nombre.trim().toLowerCase()
  return AMBIENTES_VEDADOS.includes(normalizado)
}

export const CATALOGOS_GENERALES_QUERY = {
  queryKey: ["catalogos-generales"] as const,
  queryFn: fetchCatalogosGenerales,
  staleTime: 'static',
} as const;
// GET /api/v2/catalogos
export function fetchCatalogosGenerales(): Promise<CatalogosGeneralesDto> {
  return request<CatalogosGeneralesDto>(`${V2}${RUTAS.catalogos}`).then((catalogos) => {
    catalogos.lstCatAmbiente = (catalogos.lstCatAmbiente ?? []).filter(
      (ambiente) => !esAmbienteVedado(ambiente.nombre),
    );
    return catalogos;
  });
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

// La misma regla que en el catálogo: si alguien pide por id un ambiente vedado, no se lo
// devuelve. Hoy nadie llama a esto, pero dejar la puerta abierta sería dejar una forma de
// traerlo de vuelta a la pantalla.
export function fetchAmbiente(id: number): Promise<CatAmbienteDto> {
  return axiosClient
    .get<CatAmbienteDto>(`${V2}${RUTAS.ambientes}/${id}`)
    .then((res) => {
      if (esAmbienteVedado(res.data.nombre)) {
        throw new Error(`El ambiente ${res.data.nombre} no está disponible.`);
      }
      return res.data;
    });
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
 *
 * ⚠️ OJO: pega en la ruta SIN el id, y el controller es @PUT @Path("/{id}"). Queda
 * declarada porque es la forma del contrato viejo, pero NO la uses: para guardar el aviso
 * de un paso está guardarSolNImplAvisoVersionesPorId(), acá abajo.
 */
export function actualizarSolicitudesImplAvisoVersiones(solicitud: SolNImplantacionAvisoVersionesUpdateDto): Promise<SolNImplantacionAvisoVersionesDto> {
  return axiosClient
      .put<SolNImplantacionAvisoVersionesDto>(`${V2}${RUTAS.solicitudesImplAvisoVersiones}`, solicitud)
      .then((res) => res.data);
}

/**
 * PUT /api/v2/solicitudesImplAvisoVersiones/{id}  -- el id ES el de la solicitud.
 *
 * Upsert: el backend busca la fila por solicitud y la crea o la actualiza. Es el guardado
 * del paso 'aviso-versiones'.
 */
export function guardarSolNImplAvisoVersionesPorId(
  id: number,
  dto: SolNImplantacionAvisoVersionesRequestDto,
): Promise<SolNImplantacionAvisoVersionesDto> {
  return axiosClient
      .put<SolNImplantacionAvisoVersionesDto>(`${V2}${RUTAS.solicitudesImplAvisoVersiones}/${id}`, dto)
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
export function actualizarSolNImplantacionDocumento(
  id: number,
  solicitud: SolNImplantacionDocumentoRequestDto,
): Promise<SolNImplantacionDocumentoDto> {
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
 *  PUT /api/v2/solicitudesNImplPruebas/{id}  -- el id es el de LA FILA, no el de la solicitud.
 * */
export function actualizarSolNImplantacionPruebasPorId(
  id: number,
  solicitud: SolNImplantacionPruebasRequestDto,
): Promise<SolNImplantacionPruebasDto> {
  return axiosClient.put<SolNImplantacionPruebasDto>(`${V2}${RUTAS.solicitudesNImplPruebas}/${id}`, solicitud)
      .then((res) => res.data);
}

/**
 *  DELETE /api/v2/solicitudesNImplPruebas/{id}  -- el id es el de LA FILA.
 * */
export function eliminarSolNImplantacionPruebasPorId(id: number): Promise<boolean> {
  return axiosClient.delete<boolean>(`${V2}${RUTAS.solicitudesNImplPruebas}/${id}`)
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
//
// 404 -> null, NO error. Una solicitud recien creada todavia no tiene fila en IMPL_VOBO:
// el PUT es el que la crea. Que "no exista todavia" no es una falla, y tratarlo como tal
// hacia que TanStack Query reintentara tres veces cada vez que se abria el paso (los
// cuatro 404 seguidos en la consola).
export function fetchSolNImplVOBOPorId(id: number): Promise<SolNImplantacionVOBODto | null> {
  return request<SolNImplantacionVOBODto>(`${V2}${RUTAS.solicitudesImplVOBO}/${id}`).catch(
    (error: unknown) => {
      if (esStatus(error, 404)) return null;
      throw error;
    },
  );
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

// 📧 POST /api/v2/correos/implantacion
//
// El único envío de correo del front.
//
// El 502 (el SMTP rechazó el correo) NO se convierte en excepción: el cuerpo de esa
// respuesta es el MISMO DTO, con fallo=true y el motivo adentro, y esos datos son
// justamente los que hay que mostrar. Convertirlo en Error los tiraría a la basura. Por
// eso los cuatro resultados posibles (enviado, simulado, sin destinatarios, rechazado)
// vuelven por el mismo camino, y quien llama los distingue por los campos.
//
// Lo que sí sigue siendo excepción: un 400 por datos malos y un error de red.
export function enviarNotificacionImplantacion(
  payload: NotificacionImplantacionRequestDto,
): Promise<NotificacionImplantacionDto> {
  return request<NotificacionImplantacionDto>(`${V2}${RUTAS.correosImplantacion}`, {
    method: "POST",
    data: payload,
    validateStatus: (status) => status === 200 || status === 502,
  });
}

// ⭐ POST /api/v2/correos/prueba -- la version minima.
//
// Mismo trato del 502 que el envio de verdad: el cuerpo trae el motivo del rechazo y hay
// que poder leerlo, asi que no se convierte en excepcion.
export function enviarCorreoDePrueba(
  payload: CorreoPruebaRequestDto = {},
): Promise<CorreoPruebaDto> {
  return request<CorreoPruebaDto>(`${V2}${RUTAS.correosPrueba}`, {
    method: "POST",
    data: payload,
    validateStatus: (status) => status === 200 || status === 502,
  });
}

// GET /api/v2/solicitudesImplChecklistTemplates/{id}
export function fetchSolNImplChecklistTemplPorId(id: number,): Promise<SolRImplantacionChecklistTemplateDto> {
  return axiosClient.get<SolRImplantacionChecklistTemplateDto>(`${V2}${RUTAS.solicitudesImplChecklistTemplates}/${id}`,)
    .then((res) => res.data)
}

//  Falta este endpoint

// =============================================================================
// 🧾 GET /api/v2/solicitudesImplVerificacion/{id}  -- SOLO LECTURA
// =============================================================================
//
// ⭐ EL ESTADO COMPLETO DE LA VERIFICACION, por ID_IMPLANTACION: checklist, pruebas,
// documento, aviso de versiones y Vo.Bo., en un viaje.
//
// Por qué existe: el GET de cada panel es por id de FILA, no por solicitud. Un "actualizar"
// que abre una solicitud no tendría cómo enterarse de qué checklist y qué pruebas ya tiene
// guardadas, y los editores arrancarían vacíos aunque la solicitud tuviera filas.
//
// ❗ ACÁ ESTABAN EL POST Y EL PUT DEL ENVÍO AGREGADO, el viejo "HTTP 2": un solo cuerpo con
//    los cuatro paneles, POST para agregar y PUT para sincronizar. Se sacaron. Cada paso del
//    wizard se guarda SOLO, contra la ruta de su panel:
//
//      checklist        crearImplChecklistPorId / actualizarImplChecklistPorId / eliminar…
//      pruebas          crearSolNImplantacionPruebas / actualizar…PorId / eliminar…PorId
//      documentación    actualizarSolNImplantacionDocumento
//      aviso            guardarSolNImplAvisoVersionesPorId
//
//    Lo que se perdió al sacarlo es la transacción: antes un 409 en la fila 3 de 5 se
//    llevaba las dos primeras. Ahora no, y lo compensa el front quedándose con el id de cada
//    fila creada, así reintentar actualiza en vez de duplicar. No reintroducir el agregado
//    sin hablarlo: la pantalla ya no lo llama.
export function fetchImplantacionVerificacion(
  id: number,
): Promise<SolNImplantacionVerificacionDto> {
  return request<SolNImplantacionVerificacionDto>(
    `${V2}${RUTAS.solicitudesImplVerificacion}/${id}`,
  );
}
