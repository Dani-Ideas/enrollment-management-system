import axios, { type AxiosRequestConfig } from "axios";
import type {
  CatalogosGeneralesDto,
  CatDocumentoDto,
  ConfirmarImportacionRequestDto,
  ImportarDocumentosWordRequestDto,
  PrevisualizacionImportacionDto,
  SolRImplantacionDocumentoDto,
  SolRImplantacionDocumentoRequestDto,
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
  SolNImplantacionDocumentoUpdateDto,
  SolNImplantacionPruebasRequestIdDto,
  SolNImplantacionPruebasDto,
  SolNImplantacionPruebasRequestDto,
  SolNImplantacionResultadoDto,
  SolNImplantacionResultadoRequestDto,
  SolNImplantacionVerificacionDto,
  SolNImplantacionVOBODto,
  SolNImplantacionVOBORequestDto,
  SolRImplantacionChecklistTemplateDto,
  SolRImplantacionChecklistTemplateAgrupadaDto,
  SolRImplantacionChecklistTemplateRequestDto,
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

// ⭐ TODO error sale de aca como ErrorHttp, con el cuerpo ya legible.
//
// Antes esto vivia solo en request(), y 26 de las funciones de este archivo llaman a
// axiosClient directo, asi que a la pantalla les llegaba un AxiosError crudo que se leia
// "Request failed with status code 400" -- sin decir que campo. El interceptor cubre las 26
// sin tocarlas una por una.
axiosClient.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) =>
    Promise.reject(new ErrorHttp(parseErrorBody(error), statusDe(error))),
);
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
  // CAT_DOCUMENTO: catálogo de documentos esperados. Fuera de /catalogos a propósito -- ese
  // bundle espeja campo por campo lo que manda producción.
  catDocumento: '/catDocumento',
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

  // Importación de la grilla de documentos desde Word, y la plantilla .docx que se descarga.
  solRImplantacionDocumento: '/solRImplantacionDocumento',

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

/** Junta los campos que fallaron, con tope para que el toast no sea una pared de texto. */
function resumirCampos(campos: string[]): string {
  const TOPE = 3;
  if (campos.length <= TOPE) return campos.join(" · ");
  return `${campos.slice(0, TOPE).join(" · ")} (y ${campos.length - TOPE} más)`;
}

function parseErrorBody(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : String(error);
  }
  const body: unknown = error.response?.data;
  if (typeof body === "object" && body !== null) {
    const p = body as Record<string, unknown>;

    // ProblemDetails de este backend: `errores` es un mapa campo -> mensaje. Antes caia en el
    // Object.values() de abajo y se imprimia como "[object Object]", que es exactamente por
    // que un 400 de validacion no se podia diagnosticar desde la pantalla.
    if (typeof p.errores === "object" && p.errores !== null) {
      const campos = Object.entries(p.errores as Record<string, unknown>).map(
        ([campo, mensaje]) => `${campo}: ${String(mensaje)}`,
      );
      if (campos.length > 0) return resumirCampos(campos);
    }

    // proyectoDebut manda otra forma: `errors: [{field, violationMessage}]`. Este archivo es
    // el mismo en los dos repos, asi que entiende las dos.
    if (Array.isArray(p.errors)) {
      const campos = (p.errors as Record<string, unknown>[]).map(
        (e) => `${String(e.field ?? "")}: ${String(e.violationMessage ?? "")}`,
      );
      if (campos.length > 0) return resumirCampos(campos);
    }

    if (typeof p.detail === "string" && p.detail !== "") return p.detail;
    if (typeof p.title === "string" && p.title !== "") return p.title;
  }
  if (error.response) {
    return `${error.response.status} ${error.response.statusText}`;
  }
  return error.message;
}
// uso de axios
async function request<T>(path: string, config?: AxiosRequestConfig): Promise<T> {
  try {
    const response = await axiosClient.request<T>({ url: path, ...config });
    return response.data;
  } catch (error) {
    // El interceptor ya lo convirtio. Volver a envolverlo perderia el status, porque
    // statusDe() solo sabe leer AxiosError.
    if (error instanceof ErrorHttp) throw error;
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
 * PUT /api/v2/solicitudesImplAvisoVersiones  -- SIN id en la ruta: va en el CUERPO.
 *
 * Upsert del paso 'aviso-versiones': el backend busca la fila por solicitud y la crea o la
 * actualiza. `solicitud.id` es el id de la SOLICITUD (IMPL_AVISO_VERSIONES comparte su PK
 * con SOL_N_IMPLANTACION, así que son el mismo número).
 *
 * ⭐ Este es el nombre y la forma de producción, no una invención de este repo.
 *
 * ❗ ACÁ ABAJO HABÍA guardarSolNImplAvisoVersionesPorId(id, dto), que colgaba el id de la
 *    URL. Esa era la invención: rompía el espejo con producción, donde los paneles son
 *    recursos de primer nivel y el id viaja en el cuerpo. Se fue, y el controller del
 *    backend se adaptó a esta forma.
 */
export function actualizarAvisoVersiones(solicitud: SolNImplantacionAvisoVersionesUpdateDto): Promise<SolNImplantacionAvisoVersionesDto> {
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

// ❗ ACÁ ESTABA eliminarImplChecklistPorId(id). Se fue con el resto de los DELETE del
//    proyecto: en el proyecto real casi no hay métodos de eliminación y ninguno grande, así
//    que es código que no se va a agregar. El endpoint del backend también se quitó.
//
//    Consecuencia en pantalla: Quitar solo saca filas que todavía NO se guardaron. Una fila
//    ya guardada se corrige, no se borra.

/**
 *  GET	/api/v2/solicitudesNImplDocumento/{id}
 * */
export  function consultarSolNImplantacionDocumento(id: number): Promise<SolNImplantacionDocumentoDto> {
  return axiosClient.get<SolNImplantacionDocumentoDto>(`${V2}${RUTAS.solicitudesNImplDocumento}/${id}`)
    .then((res) => res.data);
}
/**
 *  PUT /api/v2/solicitudesNImplDocumento  -- SIN id en la ruta: va en el CUERPO.
 *
 *  Upsert del paso 'documentacion'. Espeja a actualizarAvisoVersiones(): misma forma, mismo
 *  motivo. `solicitud.id` es el id de la SOLICITUD.
 *
 *  ❗ ANTES era actualizarSolNImplantacionDocumento(id, dto), con el id colgado de la URL.
 *     Ese método no existe en producción.
 */
export function actualizarDocumento(
  solicitud: SolNImplantacionDocumentoUpdateDto,
): Promise<SolNImplantacionDocumentoDto> {
  return axiosClient.put<SolNImplantacionDocumentoDto>(`${V2}${RUTAS.solicitudesNImplDocumento}`, solicitud)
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
 *  POST /api/v2/solicitudesNImplPruebas  -- UPSERT por (idImplantacion, idTipoPrueba).
 *
 *  🔑 IMPL_PRUEBAS tiene CLAVE PRIMARIA COMPUESTA: (ID_IMPLANTACION, ID_TIPO_PRUEBA). No hay
 *     id de fila. El request ya mandaba los dos campos, así que el cuerpo no cambió: lo que
 *     cambió es que crear y actualizar son LA MISMA llamada. La fila está o no está, y la
 *     clave la trae el cliente.
 *
 *  ❗ ACÁ ABAJO HABÍA actualizarSolNImplantacionPruebasPorId(id, dto) y
 *     eliminarSolNImplantacionPruebasPorId(id), las dos contra "el id de la fila", que es
 *     una columna que la tabla real no tiene (ID_IMPLANTACION_PRUEBA, PK sustituta inventada
 *     por este repo). El PUT era este mismo POST sin saberlo; el DELETE se fue con el resto
 *     de los DELETE del proyecto.
 *
 *  ⚠️ Lo que esto implica en pantalla: el TIPO DE PRUEBA es parte de la identidad de la
 *     fila. Cambiárselo a una fila ya guardada no la actualiza, crea otra y deja la vieja
 *     donde estaba -- y sin DELETE, para siempre. Por eso CampoRegistroPruebas bloquea ese
 *     <select> en cuanto la fila se guardó.
 * */
export function guardarSolNImplantacionPruebas(solicitud: SolNImplantacionPruebasRequestDto):Promise<SolNImplantacionPruebasDto>{
  return axiosClient.post<SolNImplantacionPruebasDto>(`${V2}${RUTAS.solicitudesNImplPruebas}`, solicitud)
      .then((res) => res.data);
}

/**
 * 🪓 GET /api/v2/solicitudesImplResultado/{id}
 *
 * El {id} es el de la SOLICITUD y devuelve el historial entero, no una fila.
 *
 * ❗ Las tres de abajo pasaban por axiosClient directo y ahora van por request(): asi el
 *    error sale como ErrorHttp con el `detail` del ProblemDetails ya parseado, en vez de un
 *    AxiosError crudo que en pantalla se lee "Request failed with status code 422".
 */
export function consultarImplantacionResultadoPorId(
  id: number,
): Promise<SolNImplantacionResultadoDto[]> {
  return request<SolNImplantacionResultadoDto[]>(
    `${V2}${RUTAS.solicitudesImplResultado}/${id}`,
  )
}

// POST /api/v2/solicitudesImplResultado
export function createImplResultados(
  dto: SolNImplantacionResultadoRequestDto,
): Promise<SolNImplantacionResultadoDto> {
  return request<SolNImplantacionResultadoDto>(
    `${V2}${RUTAS.solicitudesImplResultado}`,
    { method: 'POST', data: dto },
  )
}

// PUT /api/v2/solicitudesImplResultado/{id} -- aca el {id} SI es el de la fila.
export function updateImplResultadosPorId(
  id: number,
  dto: SolNImplantacionResultadoRequestDto,
): Promise<SolNImplantacionResultadoDto> {
  return request<SolNImplantacionResultadoDto>(
    `${V2}${RUTAS.solicitudesImplResultado}/${id}`,
    { method: 'PUT', data: dto },
  )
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
//
// ⭐ El NOMBRE es el de proyectoDebut y no se toca. Devuelve una LISTA porque la PK real es
//    (id, orden): esta ruta trae las filas que comparten ese id (listarPorTemplate alla).
//    Para UNA fila sola hace falta la clave entera, /{id}/{orden}.
export function fetchSolNImplChecklistTemplPorId(id: number,): Promise<SolRImplantacionChecklistTemplateDto[]> {
  return axiosClient.get<SolRImplantacionChecklistTemplateDto[]>(`${V2}${RUTAS.solicitudesImplChecklistTemplates}/${id}`,)
    .then((res) => res.data)
}

// 📋 PLANTILLAS DE CHECKLIST -- las tres de abajo NO están en el client de proyectoDebut,
// que sólo trae el GET por id de arriba. Son de este backend, que agrupa por etapa para que
// la pantalla pueda ofrecer la plantilla entera.

export const PLANTILLAS_CHECKLIST_QUERY = {
  queryKey: ["plantillas-checklist"] as const,
  queryFn: fetchPlantillasChecklist,
} as const;

// GET /api/v2/solicitudesImplChecklistTemplates
export function fetchPlantillasChecklist(): Promise<SolRImplantacionChecklistTemplateAgrupadaDto[]> {
  return request<SolRImplantacionChecklistTemplateAgrupadaDto[]>(
    `${V2}${RUTAS.solicitudesImplChecklistTemplates}`,
  );
}

// GET /api/v2/solicitudesImplChecklistTemplates/etapa/{idEtapaImplantacion}
export function fetchPlantillaChecklistPorEtapa(
  idEtapaImplantacion: number,
): Promise<SolRImplantacionChecklistTemplateAgrupadaDto> {
  return request<SolRImplantacionChecklistTemplateAgrupadaDto>(
    `${V2}${RUTAS.solicitudesImplChecklistTemplates}/etapa/${idEtapaImplantacion}`,
  );
}

// POST /api/v2/solicitudesImplChecklistTemplates
export function crearPlantillaChecklist(
  dto: SolRImplantacionChecklistTemplateRequestDto,
): Promise<SolRImplantacionChecklistTemplateAgrupadaDto> {
  return request<SolRImplantacionChecklistTemplateAgrupadaDto>(
    `${V2}${RUTAS.solicitudesImplChecklistTemplates}`,
    { method: "POST", data: dto },
  );
}

//  Falta este endpoint

// =============================================================================
// 🧾 GET /api/v2/solicitudesImplantacion/{id}/verificar  -- SOLO LECTURA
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
//      checklist        crearImplChecklistPorId / actualizarImplChecklistPorId
//      pruebas          guardarSolNImplantacionPruebas   (upsert por la clave compuesta)
//      documentación    actualizarDocumento              (id en el cuerpo)
//      aviso            actualizarAvisoVersiones         (id en el cuerpo)
//
//    Lo que se perdió al sacarlo es la transacción: antes un 409 en la fila 3 de 5 se
//    llevaba las dos primeras. Ahora no, y lo que hace tolerable reintentar es que las dos
//    rutas de fila son idempotentes: el checklist se queda con el id de cada fila creada, y
//    pruebas directamente no tiene id -- su clave la arma el propio contenido de la fila. No
//    reintroducir el agregado sin hablarlo: la pantalla ya no lo llama.
export function fetchImplantacionVerificacion(
  id: number,
): Promise<SolNImplantacionVerificacionDto> {
  // Cuelga de la solicitud: no hay ruta propia. El controller es
  // SolNImplantacionController y el metodo SolNImplantacionService.consultar().
  return request<SolNImplantacionVerificacionDto>(
    `${V2}${RUTAS.solicitudesImplantacion}/${id}/verificar`,
  );
}

// =============================================================================
// 📚 CATÁLOGO DE DOCUMENTOS  (CAT_DOCUMENTO)
// =============================================================================

/**
 * GET /api/v2/catDocumento
 *
 * 🐯 ⚠️ CAT_DOCUMENTO no es IMPL_DOCUMENTO: éste es el catálogo de documentos esperados, aquél
 * es el panel 1:1 de la solicitud. Ver el comentario en types.ts.
 *
 * ❗ HOY NO LA LLAMA NADIE. El catálogo viaja dentro de /v2/catalogos como `lstCatDocumento`,
 *    así que la pantalla lo saca de ahí y no hace este viaje. Queda declarada porque el
 *    endpoint existe y sirve para mirarlo suelto; si se decide que sobra, se va con su
 *    controller.
 */
export function fetchCatDocumento(): Promise<CatDocumentoDto[]> {
  return request<CatDocumentoDto[]>(`${V2}${RUTAS.catDocumento}`);
}

export const CAT_DOCUMENTO_QUERY = {
  queryKey: ['catDocumento'] as const,
  queryFn: fetchCatDocumento,
};

// =============================================================================
// 🐯 📝 LA PLANTILLA .DOCX NO TIENE API
// =============================================================================
//
// Es un archivo estático en frontend/public/plantilla-documentos.docx. Vite copia esa
// carpeta al build, así que termina servido bajo el base del proyecto y empaquetado en el
// WAR -- o sea dentro del EAR. CampoDocumentacion lo baja con un <a download> y listo.
//
// Acá vivían fetchPlantillaDocumentoWord, PLANTILLA_DOCUMENTO_WORD_QUERY,
// descargarPlantillaDocumentoWord y guardarPlantillaDocumentoWord, contra la tabla
// PLANTILLA_DOCUMENTO_WORD. Se borró todo: la plantilla se reemplaza cambiando el archivo
// del repo y recompilando, no subiéndola desde la pantalla.

// =============================================================================
// 🐯 📥 IMPORTACIÓN DE DOCUMENTOS DESDE WORD  (SOL_R_IMPLANTACION_DOCUMENTO)
// =============================================================================
//
// ⭐ SON DOS LLAMADAS, y la separación es el punto:
//
//      1. previsualizarImportacionDocumentos()  -> lee el .docx. NO GUARDA NADA.
//      2. confirmarImportacionDocumentos()      -> guarda lo que el usuario verificó.
//
//    El usuario compara lo extraído contra su Word y corrige antes de que nada llegue a la
//    base. El .docx no se guarda en ningún momento: sólo se le sacan los datos.

/** GET /api/v2/solRImplantacionDocumento/{id} -- el id es el de la SOLICITUD. */
export function fetchDocumentosImportados(
  idImplantacion: number,
): Promise<SolRImplantacionDocumentoDto[]> {
  return request<SolRImplantacionDocumentoDto[]>(
    `${V2}${RUTAS.solRImplantacionDocumento}/${idImplantacion}`,
  );
}

/**
 * PASO 1. POST /api/v2/solRImplantacionDocumento/previsualizar
 *
 * Es POST aunque no escriba nada: manda el archivo en el cuerpo y no es cacheable.
 */
export function previsualizarImportacionDocumentos(
  dto: ImportarDocumentosWordRequestDto,
): Promise<PrevisualizacionImportacionDto> {
  return axiosClient
      .post<PrevisualizacionImportacionDto>(
        `${V2}${RUTAS.solRImplantacionDocumento}/previsualizar`, dto)
      .then((res) => res.data);
}

/** PASO 2. POST /api/v2/solRImplantacionDocumento/confirmar */
export function confirmarImportacionDocumentos(
  dto: ConfirmarImportacionRequestDto,
): Promise<SolRImplantacionDocumentoDto[]> {
  return axiosClient
      .post<SolRImplantacionDocumentoDto[]>(
        `${V2}${RUTAS.solRImplantacionDocumento}/confirmar`, dto)
      .then((res) => res.data);
}

/** PUT -- upsert de UNA fila, para corregir algo después de haber importado. */
export function guardarDocumentoImportado(
  dto: SolRImplantacionDocumentoRequestDto,
): Promise<SolRImplantacionDocumentoDto> {
  return axiosClient
      .put<SolRImplantacionDocumentoDto>(
        `${V2}${RUTAS.solRImplantacionDocumento}`, dto)
      .then((res) => res.data);
}

/**
 * Un File del <input type="file"> -> base64 sin el prefijo del dataURL.
 *
 * FileReader devuelve "data:<mime>;base64,XXXX"; acá se corta el prefijo porque lo que el
 * backend espera es el base64 pelado (igual lo tolera si llega con prefijo).
 */
export function archivoABase64(archivo: File): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onerror = () => rechazar(new Error('No se pudo leer el archivo'));
    lector.onload = () => {
      const resultado = String(lector.result ?? '');
      const coma = resultado.indexOf(',');
      resolver(coma === -1 ? resultado : resultado.slice(coma + 1));
    };
    lector.readAsDataURL(archivo);
  });
}
