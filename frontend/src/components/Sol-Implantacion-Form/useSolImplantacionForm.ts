import { useEffect, useRef, useState } from "react"
import type { PanelImperativeHandle } from "react-resizable-panels"
import { useForm, useStore } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  actualizarChecklistItem,
  actualizarPruebaItem,
  actualizarImplantacion,
  CATALOGOS_GENERALES_QUERY,
  crearChecklistItem,
  crearChecklistTemplate,
  crearPruebaItem,
  crearImplantacion,
  fetchImplantacion,
  fetchImplantaciones,
  guardarAvisoVersiones,
  guardarDocumento,
  PLANTILLAS_CHECKLIST_QUERY,
} from "@/api/client"
import type {
  ChecklistItemRequestDTO,
  ComponenteRequestDTO,
  ImplantacionVistaDTO,
  PruebaRequestDTO,
  ImplantacionCompletaDTO,
  ImplantacionDTO,
  ImplantacionRequestDTO,
  VoBoDTO,
} from "@/api/types"
import type { CarouselApi } from "@/components/ui/carousel"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import type { FilaResumen, SeccionResumen } from "./ResumenImplantacionCadena"
import {
  type Accion,
  type AvisoVersionEditable,
  type PasoCadena,
  type CamposFormulario,
  type ChecklistItemEditable,
  type DocumentoEditable,
  type CampoComponente,
  type ComponenteEditable,
  COMPONENTE_VACIO,
  componenteValido,
  type PlantillasChecklistApi,
  type PruebaItemEditable,
  AVISO_VERSION_VACIO,
  CAMPOS_VACIOS,
  CHECKLIST_ITEM_VACIO,
  CORTE_ESCRITORIO,
  DOCUMENTO_VACIO,
  esAmbienteProduccion,
  pasosDe,
  plantillaDesdeChecklist,
  PRUEBA_ITEM_VACIO,
  aInputDatetime,
} from "./types"

export function useSolImplantacionForm({
  accion: accionUrl,
  ambiente: ambienteUrl,
}: { accion?: Accion; ambiente?: string } = {}) {
  const queryClient = useQueryClient()

  const [accion, setAccion] = useState<Accion | null>(null)

  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [maxStep, setMaxStep] = useState(0)
  const maxStepRef = useRef(0)
  const currentRef = useRef(0)

  function desbloquearHasta(destino: number) {
    maxStepRef.current = Math.max(maxStepRef.current, destino)
    setMaxStep(maxStepRef.current)
  }

  useEffect(() => {
    if (!api) return
    function onSelect() {
      const indice = api!.selectedScrollSnap()
      if (indice > maxStepRef.current) {
        api!.scrollTo(maxStepRef.current)
        return
      }
      currentRef.current = indice
      setCurrent(indice)
    }
    onSelect()
    api.on("select", onSelect)
    api.on("reInit", onSelect)
    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  function irAPaso(indice: number) {
    if (indice > maxStepRef.current) return
    api?.scrollTo(indice)
  }

  function anterior() {
    api?.scrollTo(Math.max(current - 1, 0))
  }

  // ◽ RESUMEN -- el panel colapsable/arrastrable que lo contiene.
  const esEscritorio = useMediaQuery(CORTE_ESCRITORIO)
  const resumenPanelRef = useRef<PanelImperativeHandle>(null)
  const [resumenColapsado, setResumenColapsado] = useState(false)

  function alternarResumen() {
    const panel = resumenPanelRef.current
    if (panel === null) return
    if (resumenColapsado) {
      panel.expand()
    } else {
      panel.collapse()
    }
  }

  const form = useForm({ defaultValues: CAMPOS_VACIOS })
  const campos = useStore(form.store, (state) => state.values)

  function armarSolicitudRequestDto(
    c: CamposFormulario,
    solicitudAnterior: number | null,
  ): ImplantacionRequestDTO {
    return {
      solicitudAnterior,
      estado: Number(c.estadoId),
      sistema: Number(c.sistemaId),
      responsableProyecto: Number(c.responsableProyectoId),
      responsableDesarrollo: Number(c.responsableDesarrolloId),
      responsableImplantacion: Number(c.responsableImplantacionId),
      ambiente: Number(c.ambienteId),
      proyecto: c.proyecto,
      version: c.version,
      descripcion: c.descripcion.trim() === "" ? null : c.descripcion,
      fechaImplantacionPlanteada: c.fechaPlanteada,
      fechaImplantacionReal: c.fechaReal.trim() === "" ? null : c.fechaReal,
    }
  }

  const catalogoCompleto = campos.estadoId !== "" && campos.sistemaId !== "" && campos.ambienteId !== ""
  const responsablesCompletos =
    campos.responsableProyectoId !== "" && campos.responsableDesarrolloId !== "" && campos.responsableImplantacionId !== ""
  // La descripcion NO es opcional (la fecha real si: la solicitud todavia no se implanto).
  const datosProyectoCompletos =
    campos.proyecto.trim() !== "" &&
    campos.version.trim() !== "" &&
    campos.fechaPlanteada !== "" &&
    campos.descripcion.trim() !== ""
  // Se completa mas abajo con la regla de los componentes (necesita las listas declaradas).

  function elegirAccion(nueva: Accion, ambienteInicial?: string) {
    setAccion(nueva)
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
    if (ambienteInicial) {
      if (nueva === "crear") {
        form.setFieldValue("ambienteId", ambienteInicial)
      } else if (nueva === "actualizar") {
        setFiltroAmbienteId(ambienteInicial)
      }
    }
  }

  useEffect(() => {
    if (accionUrl && accion === null) {
      elegirAccion(accionUrl, ambienteUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accionUrl, ambienteUrl])

  const catalogosHabilitados =
    accion === "crear" || accion === "actualizar" || accion === "consultar"
  const catalogosQuery = useQuery({
    ...CATALOGOS_GENERALES_QUERY,
    enabled: catalogosHabilitados,
  })
  const estadosQuery = {
    data: catalogosQuery.data?.estados,
    isLoading: catalogosQuery.isLoading,
    isSuccess: catalogosQuery.isSuccess,
  }
  const sistemasQuery = {
    data: catalogosQuery.data?.sistemas,
    isLoading: catalogosQuery.isLoading,
    isSuccess: catalogosQuery.isSuccess,
  }
  const responsablesQuery = {
    data: catalogosQuery.data?.responsables,
    isLoading: catalogosQuery.isLoading,
    isSuccess: catalogosQuery.isSuccess,
  }
  const ambientesQuery = {
    data: catalogosQuery.data?.ambientes,
    isLoading: catalogosQuery.isLoading,
    isSuccess: catalogosQuery.isSuccess,
  }
  const tiposPruebaQuery = {
    data: catalogosQuery.data?.tiposPrueba,
    isLoading: catalogosQuery.isLoading,
    isSuccess: catalogosQuery.isSuccess,
  }
  const catalogosListos = catalogosQuery.isSuccess

  // Los filtros de la lista. Viven aca arriba porque el de ambiente tambien decide cuantos
  // pasos tiene el flujo (ver llevaPaneles, abajo).
  const [filtroEstadoId, setFiltroEstadoId] = useState("")
  const [filtroSistemaId, setFiltroSistemaId] = useState("")
  const [filtroAmbienteId, setFiltroAmbienteId] = useState("")

  // 📌 PASOS DINAMICOS -- NUCLEO EN EL HOOK: el ambiente elegido decide si el flujo
  // termina en pruebas o sigue hasta el Vo.Bo.
  //
  // El ambiente que manda sobre los pasos. Son DOS fuentes, no una:
  //   - crear, o ya cargada una solicitud -> campos.ambienteId (el campo del formulario);
  //   - actualizar/consultar recien entrados -> filtroAmbienteId, porque elegirAccion()
  //     mete ahi el ambiente que se eligio en el menu, no en el formulario.
  // Mirar solo campos.ambienteId era el bug: "Actualizar en Desarrollo" mostraba igual los
  // 6 pasos, con Documentacion y Vo.Bo., porque el campo todavia estaba vacio.
  const ambienteActivoId = campos.ambienteId !== "" ? campos.ambienteId : filtroAmbienteId
  const nombreAmbienteActivo = ambientesQuery.data?.find(
    (a) => String(a.id) === ambienteActivoId,
  )?.nombre

  // Sin ningun ambiente todavia se muestra el flujo largo, para que el stepper no pierda
  // pasos justo al entrar y los recupere despues.
  const llevaPaneles =
    !catalogosListos || ambienteActivoId === "" || esAmbienteProduccion(nombreAmbienteActivo)

  const pasos = pasosDe(accion, llevaPaneles)
  const ultimoPaso = Math.max(pasos.length - 1, 0)

  // 📌 PASOS DINAMICOS
  function pasoDe(paso: PasoCadena): number {
    return pasos.indexOf(paso)
  }

  // 📌 PASOS DINAMICOS
  function trasPaso(paso: PasoCadena): number {
    const i = pasos.indexOf(paso)
    if (i === -1) return 0
    return Math.min(i + 1, ultimoPaso)
  }

  // 📌 PASOS DINAMICOS: sin esto, cambiar de ambiente deja el carrusel en un paso inexistente.
  useEffect(() => {
    if (maxStepRef.current > ultimoPaso) {
      maxStepRef.current = ultimoPaso
      setMaxStep(ultimoPaso)
    }
    if (currentRef.current > ultimoPaso) {
      api?.scrollTo(ultimoPaso)
    }
  }, [ultimoPaso, api])

  const ESTADO_POR_DEFECTO = "Pendiente"

  function idEstadoPorDefecto(): string {
    const fila = estadosQuery.data?.find(
      (e) => e.estado.trim().toLowerCase() === ESTADO_POR_DEFECTO.toLowerCase(),
    )
    return fila === undefined ? "" : String(fila.id)
  }

  function camposInicialesCrear(): CamposFormulario {
    return { ...CAMPOS_VACIOS, estadoId: idEstadoPorDefecto() }
  }

  function dtoACampos(s: ImplantacionDTO): CamposFormulario {
    return {
      estadoId: String(estadosQuery.data?.find((e) => e.estado === s.estado)?.id ?? ""),
      sistemaId: String(sistemasQuery.data?.find((x) => x.nombre === s.sistema)?.id ?? ""),
      responsableProyectoId: String(responsablesQuery.data?.find((r) => r.nombreLargo === s.responsableProyecto)?.id ?? ""),
      responsableDesarrolloId: String(responsablesQuery.data?.find((r) => r.nombreLargo === s.responsableDesarrollo)?.id ?? ""),
      responsableImplantacionId: String(responsablesQuery.data?.find((r) => r.nombreLargo === s.responsableImplantacion)?.id ?? ""),
      ambienteId: String(ambientesQuery.data?.find((a) => a.nombre === s.ambiente)?.id ?? ""),
      proyecto: s.proyecto,
      version: s.version,
      descripcion: s.descripcion ?? "",
      fechaPlanteada: aInputDatetime(s.fechaImplantacionPlanteada),
      fechaReal: aInputDatetime(s.fechaImplantacionReal),
    }
  }

  function camposAVistaPrevia(c: CamposFormulario): ImplantacionVistaDTO {
    return {
      id: 0,
      estado: estadosQuery.data?.find((e) => String(e.id) === c.estadoId)?.estado ?? "",
      sistema: sistemasQuery.data?.find((s) => String(s.id) === c.sistemaId)?.nombre ?? "",
      responsableProyecto: responsablesQuery.data?.find((r) => String(r.id) === c.responsableProyectoId)?.nombreLargo ?? "",
      responsableDesarrollo: responsablesQuery.data?.find((r) => String(r.id) === c.responsableDesarrolloId)?.nombreLargo ?? "",
      responsableImplantacion: responsablesQuery.data?.find((r) => String(r.id) === c.responsableImplantacionId)?.nombreLargo ?? "",
      ambiente: ambientesQuery.data?.find((a) => String(a.id) === c.ambienteId)?.nombre ?? "",
      proyecto: c.proyecto,
      version: c.version,
      descripcion: c.descripcion.trim() === "" ? null : c.descripcion,
      fechaImplantacionPlanteada: c.fechaPlanteada,
      fechaImplantacionReal: c.fechaReal.trim() === "" ? null : c.fechaReal,
    }
  }


  function useSolicitudes() {
    return useQuery({
      queryKey: ["solicitudes"],
      queryFn: fetchImplantaciones,
      enabled:
        accion === "actualizar" || accion === "consultar" || (accion === "crear" && clonarAbierto),
      staleTime: 10 * 1000,
      select: (data) => {
        if (accion !== "actualizar" && accion !== "crear") return data
        const estadoNombre =
          filtroEstadoId === "" ? null : estadosQuery.data?.find((e) => String(e.id) === filtroEstadoId)?.estado
        const sistemaNombre =
          filtroSistemaId === "" ? null : sistemasQuery.data?.find((s) => String(s.id) === filtroSistemaId)?.nombre
        const ambienteNombre =
          filtroAmbienteId === "" ? null : ambientesQuery.data?.find((a) => String(a.id) === filtroAmbienteId)?.nombre
        // Solo los tres filtros que el usuario elige. Aca habia un cuarto,
        // `accion !== "crear" || i.etapa === "Primaria"`, que al clonar dejaba pasar solo
        // las solicitudes cuya etapa se llamara LITERALMENTE "Primaria" -- vaciaba la lista
        // de clonado sin que nada en pantalla explicara por que. Las etapas ya no existen.
        return data.filter(
          (i) =>
            (estadoNombre === null || i.estado === estadoNombre) &&
            (sistemaNombre === null || i.sistema === sistemaNombre) &&
            (ambienteNombre === null || i.ambiente === ambienteNombre),
        )
      },
    })
  }

  const [componentesNuevos, setComponentesNuevos] = useState<ComponenteEditable[]>([COMPONENTE_VACIO])

  function agregarComponenteNuevo() {
    setComponentesNuevos((anteriores) => [...anteriores, COMPONENTE_VACIO])
  }
  function cambiarComponenteNuevo(indice: number, campo: CampoComponente, valor: string) {
    setComponentesNuevos((anteriores) =>
      anteriores.map((el, i) => (i === indice ? { ...el, [campo]: valor } : el)),
    )
  }
  function quitarComponenteNuevo(indice: number) {
    setComponentesNuevos((anteriores) => anteriores.filter((_, i) => i !== indice))
  }

  // ⭐ HTTP 1 de 2 (crear): POST de la solicitud. Su data.solicitud.id es lo unico que habilita el HTTP 2.
  //
  // El DTO se arma ADENTRO del mutationFn, no en crearSolicitudConComponentes(): asi
  // cualquier throw de armado queda en la mutacion (query-core convierte un throw sincronico
  // del mutationFn en promesa rechazada) y sale por el Alert "No se pudo crear la solicitud"
  // que ya esta en pantalla, en vez de explotar sin manejar en el onClick.
  const crearImplantacionMutation = useMutation({
    mutationFn: () =>
      crearImplantacion({
        solicitud: armarSolicitudRequestDto(campos, null),
        componentes: componentesNuevos.map((el) => ({
          id: null,
          nombre: el.nombre,
          version: el.version,
          descripcion: el.descripcion,
        })),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["solicitudes"] })
      desbloquearHasta(ultimoPaso)
      api?.scrollTo(pasoDe("confirmacion"))
    },
  })

  function crearSolicitudConComponentes() {
    crearImplantacionMutation.mutate()
  }

  function crearOtra() {
    form.reset(camposInicialesCrear())
    crearImplantacionMutation.reset()
    setComponentesNuevos([])
    setClonarAbierto(false)
    clonarMutation.reset()
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
    resetearCadena()
  }

  // 🔳 CLONAR -- NUCLEO: GET de una solicitud existente + reset del form. No hay endpoint de clonado.
  const [clonarAbierto, setClonarAbierto] = useState(false)
  const clonarMutation = useMutation({
    mutationFn: fetchImplantacion,
    onSuccess: (dto) => {
      form.reset({ ...dtoACampos(dto.solicitud), fechaPlanteada: "", fechaReal: "" }, { keepDefaultValues: true })
      setClonarAbierto(false)
    },
  })

  // 🔳 CLONAR
  function clonarDesde(id: number) {
    clonarMutation.mutate(id)
  }

  const solicitudesQuery = useSolicitudes()

  const [listaIdInput, setListaIdInput] = useState("")
  const [solicitudIdActual, setSolicitudIdActual] = useState<number | null>(null)
  const [baseline, setBaseline] = useState<CamposFormulario | null>(null)
  const baselineIdRef = useRef<number | null>(null)

  const buscarSolicitudMutation = useMutation({
    mutationFn: fetchImplantacion,
    // 🔎 DEPURACION TEMPORAL
    onSuccess: (data) =>
      console.log("[SEL] 2. GET OK. claves del DTO =", Object.keys(data), {
        tieneComponentes: Array.isArray(data.componentes),
        checklist: data.checklist?.length,
        pruebas: data.pruebas?.length,
        solicitud: data.solicitud,
      }),
    onError: (e) => console.error("[SEL] 2. GET FALLO:", e),
  })

  const [componentesEditables, setComponentesEditables] = useState<ComponenteEditable[]>([])
  const componentesOriginalRef = useRef<ComponenteEditable[]>([])

  function agregarComponenteEditable() {
    setComponentesEditables((anteriores) => [...anteriores, COMPONENTE_VACIO])
  }
  function cambiarComponenteEditable(indice: number, campo: CampoComponente, valor: string) {
    setComponentesEditables((anteriores) =>
      anteriores.map((el, i) => (i === indice ? { ...el, [campo]: valor } : el)),
    )
  }
  function quitarComponenteEditable(indice: number) {
    setComponentesEditables((anteriores) => anteriores.filter((_, i) => i !== indice))
  }

  function elegirSolicitud(id: number) {
    // 🔎 DEPURACION TEMPORAL
    console.log("[SEL] 1. clic en la fila. id =", id, "| accion =", accion)
    setSolicitudIdActual(id)
    buscarSolicitudMutation.mutate(id)
  }

  // Al tocar el campo se borra el error de la busqueda anterior. Sin esto, "No se
  // encontro esa solicitud" quedaba pegado en pantalla aunque el input estuviera vacio o
  // ya tuviera otro numero: el error vive en la mutacion, que nadie reseteaba.
  function cambiarListaIdInput(valor: string) {
    setListaIdInput(valor)
    if (buscarSolicitudMutation.isError || buscarSolicitudMutation.isSuccess) {
      buscarSolicitudMutation.reset()
    }
  }

  function buscarPorIdInput() {
    const id = Number(listaIdInput)
    if (!Number.isInteger(id) || id <= 0) return
    elegirSolicitud(id)
  }

  // REGLA DE NEGOCIO: al menos un componente con descripcion. Una fila vacia no cuenta
  // (se descartan igual al enviar), y el backend la rechaza con 409 si igual llega sin
  // ninguno -- aca solo se evita que el usuario llegue hasta el final para que le digan
  // que no. La lista depende de la accion: al crear son los nuevos, al editar los cargados.
  const componentesDeLaSolicitud = accion === "crear" ? componentesNuevos : componentesEditables
  const hayAlMenosUnComponente = componentesDeLaSolicitud.some(componenteValido)
  const formularioCompleto =
    catalogoCompleto && responsablesCompletos && datosProyectoCompletos && hayAlMenosUnComponente


  const huboCambios = baseline !== null && JSON.stringify(campos) !== JSON.stringify(baseline)
  const huboCambiosComponentes =
    JSON.stringify(componentesEditables) !== JSON.stringify(componentesOriginalRef.current)
  const hayAlgoQueGuardar = huboCambios || huboCambiosComponentes

  // ⭐ HTTP 1 de 2 (actualizar): PUT de la solicitud -- aca el id ya existe, no hay que esperarlo.
  //
  // Mismo criterio que el POST: el DTO se arma adentro del mutationFn. Aca importa mas
  // todavia, porque guardarCambios() envuelve la llamada en un catch vacio -- armado afuera,
  // cualquier throw de armado se lo comia ese catch y el usuario no veia nada.
  const actualizarImplantacionMutation = useMutation({
    mutationFn: () => {
      const componentes: ComponenteRequestDTO[] = componentesEditables.map((el) => ({
        id: el.id,
        nombre: el.nombre,
        version: el.version,
        descripcion: el.descripcion,
      }))
      const solicitud = armarSolicitudRequestDto(campos, null)
      return actualizarImplantacion(solicitudIdActual!, { solicitud, componentes })
    },
  })

  const [guardadoConfirmado, setGuardadoConfirmado] = useState(false)

  async function guardarCambios() {
    if (!hayAlgoQueGuardar || !formularioCompleto || solicitudIdActual === null) return
    try {
      const actualizada = await actualizarImplantacionMutation.mutateAsync()
      setBaseline(campos)
      const sincronizadas = actualizada.componentes.map((f) => ({
        id: f.id,
        nombre: f.nombre,
        version: f.version,
        descripcion: f.descripcion,
      }))
      componentesOriginalRef.current = sincronizadas
      setComponentesEditables(sincronizadas)
      queryClient.invalidateQueries({ queryKey: ["solicitudes"] })
      setGuardadoConfirmado(true)
    } catch {
      // A proposito vacio: el error ya vive en actualizarImplantacionMutation y la pantalla
      // lo muestra con su Alert "No se pudo guardar el cambio". Lo unico que hace este catch
      // es evitar el unhandled rejection de mutateAsync.
    }
  }

  function actualizarOtra() {
    setSolicitudIdActual(null)
    setBaseline(null)
    baselineIdRef.current = null
    form.reset()
    setListaIdInput("")
    setComponentesEditables([])
    componentesOriginalRef.current = []
    setGuardadoConfirmado(false)
    buscarSolicitudMutation.reset()
    actualizarImplantacionMutation.reset()
    actualizarCargaMutation.reset()
    guardarVerificacionMutation.reset()
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
    resetearCadena()
  }

  function empezarDeNuevo() {
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
    form.reset()
    setBaseline(null)
    setSolicitudIdActual(null)
    baselineIdRef.current = null
    setListaIdInput("")
    buscarSolicitudMutation.reset()
    crearImplantacionMutation.reset()
    setClonarAbierto(false)
    clonarMutation.reset()
    actualizarImplantacionMutation.reset()
    actualizarCargaMutation.reset()
    guardarVerificacionMutation.reset()
    consultarMutation.reset()
    setComponentesNuevos([])
    setComponentesEditables([])
    componentesOriginalRef.current = []
    setGuardadoConfirmado(false)
    setFiltroEstadoId("")
    setFiltroSistemaId("")
    setFiltroAmbienteId("")
    resetearCadena()
  }


  function fabricarManejadorLista<T>(set: React.Dispatch<React.SetStateAction<T[]>>, vacio: T) {
    return {
      agregar: () => set((anteriores) => [...anteriores, vacio]),
      // Para aplicar una plantilla: agrega al final y NO borra lo que ya estaba escrito.
      agregarVarias: (nuevas: T[]) => set((anteriores) => [...anteriores, ...nuevas]),
      cambiar: (indice: number, campo: keyof T, valor: string) =>
        set((anteriores) => anteriores.map((el, i) => (i === indice ? { ...el, [campo]: valor } : el))),
      quitar: (indice: number) => set((anteriores) => anteriores.filter((_, i) => i !== indice)),
    }
  }

  // 📋 PLANTILLAS DE CHECKLIST: UNA sola query y UNA sola mutacion. guardar() recibe las
  // filas del checklist que lo llama, y aplicar una plantilla es puro estado local
  // (agregarVarias), sin HTTP.
  const plantillasChecklistQuery = useQuery(PLANTILLAS_CHECKLIST_QUERY)
  const guardarPlantillaChecklistMutation = useMutation({
    mutationFn: crearChecklistTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLANTILLAS_CHECKLIST_QUERY.queryKey })
    },
  })

  const plantillasChecklist: PlantillasChecklistApi = {
    query: plantillasChecklistQuery,
    arquitecturas: catalogosQuery.data?.tiposArquitectura ?? [],
    guardando: guardarPlantillaChecklistMutation.isPending,
    error: guardarPlantillaChecklistMutation.isError
      ? (guardarPlantillaChecklistMutation.error as Error).message
      : null,
    guardada: guardarPlantillaChecklistMutation.isSuccess ? guardarPlantillaChecklistMutation.data.nombre : null,
    // Guardar una plantilla es opcional: si falta el nombre, la arquitectura o no hay
    // ninguna fila util, no se hace nada en vez de cortarle el paso al usuario con un error.
    guardar: (nombre, tipoArquitecturaId, items) => {
      const filas = plantillaDesdeChecklist(items)
      if (nombre.trim() === "" || tipoArquitecturaId === "" || filas.length === 0) return
      guardarPlantillaChecklistMutation.mutate({
        nombre: nombre.trim(),
        tipoArquitectura: Number(tipoArquitecturaId),
        filas,
      })
    },
  }

  const [checklist, setChecklist] = useState<ChecklistItemEditable[]>([])
  const checklistAcciones = fabricarManejadorLista(setChecklist, CHECKLIST_ITEM_VACIO)
  const [pruebas, setPruebas] = useState<PruebaItemEditable[]>([])
  const pruebasAcciones = fabricarManejadorLista(setPruebas, PRUEBA_ITEM_VACIO)
  const [documento, setDocumento] = useState<DocumentoEditable>(DOCUMENTO_VACIO)
  const [aviso, setAviso] = useState<AvisoVersionEditable>(AVISO_VERSION_VACIO)
  const [voBo, setVoBo] = useState<VoBoDTO | null>(null)

  useEffect(() => {
    if (accion !== "crear" || !catalogosListos) return
    const id = idEstadoPorDefecto()
    if (id === "") return
    if (form.state.values.estadoId === "") form.setFieldValue("estadoId", id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accion, catalogosListos])

  async function guardarPanelesNivel(
    solicitudId: number,
    checklist: ChecklistItemEditable[],
    pruebas: PruebaItemEditable[],
    documento: DocumentoEditable,
    aviso: AvisoVersionEditable,
  ) {
    for (const item of checklist) {
      if (item.seccion.trim() === "" && item.actividad.trim() === "") continue
      const dto: ChecklistItemRequestDTO = {
        estado: Number(item.estadoId),
        responsable: Number(item.responsableId),
        seccion: item.seccion,
        actividad: item.actividad,
        descripcion: item.descripcion,
        conexion: item.conexion,
        comentario: item.comentario.trim() === "" ? null : item.comentario,
      }
      if (item.id === null) {
        await crearChecklistItem(solicitudId, dto)
      } else {
        await actualizarChecklistItem(solicitudId, item.id, dto)
      }
    }

    for (const item of pruebas) {
      if (item.tipoPruebaId === "" && item.ruta.trim() === "") continue
      const dto: PruebaRequestDTO = {
        tipoPrueba: Number(item.tipoPruebaId),
        estado: Number(item.estadoId),
        ruta: item.ruta,
        alcance: item.alcance,
        resultado: item.resultado,
        comentario: item.comentario,
      }
      if (item.id === null) {
        await crearPruebaItem(solicitudId, dto)
      } else {
        await actualizarPruebaItem(solicitudId, item.id, dto)
      }
    }

    if (documento.completo || documento.comentario.trim() !== "") {
      await guardarDocumento(solicitudId, documento)
    }
    if (aviso.reporte.trim() !== "") {
      await guardarAvisoVersiones(solicitudId, aviso)
    }
  }

  // ⭐ HTTP 2 de 2: TODO lo que va despues de la primaria, en una sola secuencia await tras await.
  // ⭐ HTTP 2 de 2: la verificacion de LA solicitud (checklist, pruebas, documento y aviso).
  // Antes esto recorria una cadena de tres niveles creando solicitudes hijas; en el modelo
  // real no existe tal cadena: IMPL_CHECKLIST, IMPL_PRUEBAS, IMPL_DOCUMENTO,
  // IMPL_AVISO_VERSIONES e IMPL_VOBO cuelgan todas del MISMO id_implantacion.
  async function enviarVerificacion() {
    // ⭐ CANDADO: sin id de solicitud no sale ni un HTTP del paso 2 (todo cuelga de ella).
    // En "crear" el id lo devuelve el HTTP 1; en "actualizar" ya venia cargado.
    const id = crearImplantacionMutation.data?.solicitud.id ?? solicitudIdActual
    if (id === null || id === undefined) {
      throw new Error("Todavía no hay una solicitud a la que colgarle la verificación")
    }

    await guardarPanelesNivel(id, checklist, pruebas, documento, aviso)
    // El VoBo lo recalcula el backend al guardar los paneles: se relee en vez de deducirlo.
    setVoBo((await fetchImplantacion(id)).voBo ?? null)
  }

  // ⭐ CONTROL DEL HTTP 2: un solo envio en vuelo -- su isPending bloquea botones y navegacion.
  const cadenaMutation = useMutation({
    mutationFn: enviarVerificacion,
    onSuccess: () => {
      desbloquearHasta(ultimoPaso)
      api?.scrollTo(pasoDe("vobo"))
    },
  })

  function enviarCadena() {
    cadenaMutation.mutate()
  }

  function continuarCadena(siguientePaso: number) {
    desbloquearHasta(siguientePaso)
    api?.scrollTo(siguientePaso)
  }

  function resetearCadena() {
    setChecklist([])
    setPruebas([])
    setDocumento(DOCUMENTO_VACIO)
    setAviso(AVISO_VERSION_VACIO)
    setVoBo(null)
    cadenaMutation.reset()
  }

  function aplicarNivelConsultado(
    dto: ImplantacionCompletaDTO,
    formNivel: typeof form,
    setChecklist: (items: ChecklistItemEditable[]) => void,
    setPruebas: (items: PruebaItemEditable[]) => void,
    setDocumento: (d: DocumentoEditable) => void,
    setAviso: (a: AvisoVersionEditable) => void,
    setVoBo: (v: VoBoDTO | null) => void,
    setBaseline?: (c: CamposFormulario) => void,
  ) {
    const camposNivel = dtoACampos(dto.solicitud)
    formNivel.reset(camposNivel, { keepDefaultValues: true })

    setChecklist(
      dto.checklist.map((c) => ({
        id: c.id,
        estadoId: String(estadosQuery.data?.find((e) => e.estado === c.estado)?.id ?? ""),
        responsableId: String(responsablesQuery.data?.find((r) => r.nombreLargo === c.responsable)?.id ?? ""),
        seccion: c.seccion,
        actividad: c.actividad,
        descripcion: c.descripcion,
        conexion: c.conexion,
        comentario: c.comentario ?? "",
      })),
    )
    setPruebas(
      dto.pruebas.map((p) => ({
        id: p.id,
        tipoPruebaId: String(tiposPruebaQuery.data?.find((t) => t.nombre === p.tipoPrueba)?.id ?? ""),
        estadoId: String(estadosQuery.data?.find((e) => e.estado === p.estado)?.id ?? ""),
        ruta: p.ruta,
        alcance: p.alcance,
        resultado: p.resultado,
        comentario: p.comentario,
      })),
    )
    setDocumento(dto.documento ? { completo: dto.documento.completo, comentario: dto.documento.comentario } : DOCUMENTO_VACIO)
    setAviso(dto.avisoVersiones ? { reporte: dto.avisoVersiones.reporte } : AVISO_VERSION_VACIO)
    setVoBo(dto.voBo ?? null)
    setBaseline?.(camposNivel)
  }

  // Consultar: UNA solicitud con todos sus paneles. Antes exigia que fuera "Primaria" y
  // recorria la cadena hacia abajo; en el modelo real no hay cadena que recorrer.
  async function cargarConsulta(elegida: ImplantacionCompletaDTO) {
    aplicarNivelConsultado(elegida, form, setChecklist, setPruebas, setDocumento, setAviso, setVoBo)
  }

  const consultarMutation = useMutation({
    mutationFn: cargarConsulta,
    onSuccess: () => {
      desbloquearHasta(ultimoPaso)
      api?.scrollTo(pasoDe("registro"))
    },
  })

  // "consultar": dispara la carga de la cadena apenas el selector compartido trae la
  // solicitud elegida -- mismo disparador que el baseline de "actualizar" (arriba), solo
  // que hace otra cosa con el resultado.
  useEffect(() => {
    if (accion !== "consultar") return
    if (!buscarSolicitudMutation.isSuccess || !catalogosListos) return
    if (baselineIdRef.current === solicitudIdActual) return
    baselineIdRef.current = solicitudIdActual
    consultarMutation.mutate(buscarSolicitudMutation.data)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accion, buscarSolicitudMutation.isSuccess, buscarSolicitudMutation.data, catalogosListos, solicitudIdActual])

  function consultarOtra() {
    setSolicitudIdActual(null)
    baselineIdRef.current = null
    setListaIdInput("")
    buscarSolicitudMutation.reset()
    consultarMutation.reset()
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
    resetearCadena()
  }

  // --- Actualizar (editable): "igual que consultar" -- el mismo selector compartido y los
  // mismos estados -- pero todo queda editable (FormularioImplantaciones.tsx lo renderiza
  // con disabled=false cuando accion === "actualizar") y cada paso tiene su propio "Guardar
  // cambios" en vez de limitarse a "Siguiente". ---

  // Actualizar: la misma carga que consultar, mas el baseline (para saber que cambio) y
  // las componentes complementarias editables.
  async function cargarActualizacion(elegida: ImplantacionCompletaDTO) {
    // 🔎 DEPURACION TEMPORAL
    console.log("[SEL] 4. cargarActualizacion. componentes =", elegida.componentes,
      "| documento =", elegida.documento, "| voBo =", elegida.voBo)
    setSolicitudIdActual(elegida.solicitud.id)
    aplicarNivelConsultado(
      elegida,
      form,
      setChecklist,
      setPruebas,
      setDocumento,
      setAviso,
      setVoBo,
      setBaseline,
    )
    const componentesExistentes = elegida.componentes.map((f) => ({
      id: f.id,
      nombre: f.nombre,
      version: f.version,
      descripcion: f.descripcion,
    }))
    componentesOriginalRef.current = componentesExistentes
    setComponentesEditables(componentesExistentes)
  }

  const actualizarCargaMutation = useMutation({
    mutationFn: cargarActualizacion,
    onSuccess: () => {
      // 🔎 DEPURACION TEMPORAL
      console.log("[SEL] 5. carga OK -- avanzo al paso", pasoDe("registro"), "de", ultimoPaso)
      desbloquearHasta(ultimoPaso)
      api?.scrollTo(pasoDe("registro"))
    },
    // 🔎 DEPURACION TEMPORAL -- aca cae cualquier excepcion de cargarActualizacion.
    onError: (e) => console.error("[SEL] 5. carga FALLO:", e),
  })

  // Dispara la carga de la cadena apenas el selector compartido trae la solicitud elegida
  // -- se guarda contra el id de la fila ELEGIDA (buscarSolicitudMutation.data), no contra
  // "solicitudIdActual": cargarActualizacion lo reasigna al id de la Primaria resuelta, que
  // puede ser distinto al elegido (si se elegio una secundaria/universidad), y comparar
  // contra ese mismo estado que la funcion reasigna reentraria en bucle.
  useEffect(() => {
    // 🔎 DEPURACION TEMPORAL -- cada "return" dice por que no carga.
    if (accion !== "actualizar") return
    if (!buscarSolicitudMutation.isSuccess) {
      console.log("[SEL] 3. efecto: todavia no hay GET exitoso")
      return
    }
    if (!catalogosListos) {
      console.warn("[SEL] 3. efecto: CORTADO -- los catalogos no estan listos")
      return
    }
    const elegidaId = buscarSolicitudMutation.data.solicitud.id
    if (baselineIdRef.current === elegidaId) {
      console.warn("[SEL] 3. efecto: CORTADO -- la", elegidaId, "ya estaba cargada")
      return
    }
    console.log("[SEL] 3. efecto: disparo la carga de la", elegidaId)
    baselineIdRef.current = elegidaId
    actualizarCargaMutation.mutate(buscarSolicitudMutation.data)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accion, buscarSolicitudMutation.isSuccess, buscarSolicitudMutation.data, catalogosListos])

  // Guarda checklist/pruebas/documento/aviso de un nivel que YA existe -- a diferencia de
  // guardarPanelesNivel() (llamado DESDE la cadena de "crear", nivel recien creado), aca
  // simplemente sincroniza contra un id fijo y refresca el VoBo. 3 instancias separadas,
  // mismo motivo que las de arriba.
  // ⭐ HTTP 2 (actualizar): paneles contra un id fijo -- el nivel ya existe, no se espera a nadie.
  const guardarVerificacionMutation = useMutation({
    mutationFn: async () => {
      if (solicitudIdActual === null) return
      await guardarPanelesNivel(solicitudIdActual, checklist, pruebas, documento, aviso)
      setVoBo((await fetchImplantacion(solicitudIdActual)).voBo ?? null)
    },
  })
  // "actualizar"/"consultar" recorren la MISMA cadena completa (ver cargarActualizacion/
  // cargarConsulta) -- esta bandera es la unica diferencia real entre ambos al renderizar:
  // si ya esta todo cargado, sin importar cual de las 2 mutaciones lo hizo.
  const cadenaLista =
    (accion === "consultar" && consultarMutation.isSuccess) ||
    (accion === "actualizar" && actualizarCargaMutation.isSuccess)

  // ◽ RESUMEN -- EL CONTENIDO: que secciones/filas muestra el panel (lo unico a reescribir).
  // Resumen de "todo lo llenado hasta ahora" en la cadena -- cada seccion aparece cuando ese
  // nivel/panel REALMENTE tiene datos guardados (voBo/solicitudXId), no segun que paso este
  // desbloqueado: desde que crearImplantacionMutation desbloquea toda la cadena de un saque,
  // "maxStep" ya no sirve para esto (ver su onSuccess). Solo "crear" la tiene. ResumenImplantacionCadena
  // decide por si mismo si se renderiza (no en mobile); aca solo se junta el contenido.
  const seccionesResumen: SeccionResumen[] = []

  function agregarSeccion(titulo: string, filas: FilaResumen[], pendiente = false) {
    seccionesResumen.push({ titulo, filas, pendiente })
  }

  // ◽ RESUMEN -- EL CONTENIDO: una seccion por paso del flujo, en el mismo orden que el
  // stepper. Cada una aparece como "guardada" cuando el backend ya la tiene, o como "sin
  // enviar" cuando hay algo escrito que todavia no salio.
  if (accion === "crear" || accion === "actualizar") {
    const creada = crearImplantacionMutation.data?.solicitud
    if (creada !== undefined) {
      agregarSeccion("Solicitud", [
        { etiqueta: "Id", valor: `#${creada.id}` },
        { etiqueta: "Proyecto", valor: creada.proyecto },
        { etiqueta: "Versión", valor: creada.version },
        { etiqueta: "Estado", valor: creada.estado },
      ])
    } else if (solicitudIdActual !== null) {
      agregarSeccion("Solicitud", [
        { etiqueta: "Id", valor: `#${solicitudIdActual}` },
        { etiqueta: "Proyecto", valor: campos.proyecto },
        { etiqueta: "Versión", valor: campos.version },
      ])
    } else if (campos.proyecto.trim() !== "" || campos.version.trim() !== "") {
      agregarSeccion(
        "Solicitud",
        [
          { etiqueta: "Proyecto", valor: campos.proyecto.trim() === "" ? "—" : campos.proyecto },
          { etiqueta: "Versión", valor: campos.version.trim() === "" ? "—" : campos.version },
        ],
        true,
      )
    }

    const enviado = voBo !== null
    const conChecklist = checklist.some((i) => i.seccion.trim() !== "" || i.actividad.trim() !== "")
    const conPruebas = pruebas.some((i) => i.tipoPruebaId !== "" || i.ruta.trim() !== "")
    const conDocumento = documento.completo || documento.comentario.trim() !== ""
    const conAviso = aviso.reporte.trim() !== ""

    if (conChecklist || enviado) {
      agregarSeccion(
        "Checklist",
        [
          { etiqueta: "Filas", valor: String(checklist.length) },
          { etiqueta: "Vo.Bo.", valor: voBo?.checklist === true ? "Completo" : "Pendiente" },
        ],
        !enviado,
      )
    }
    if (conPruebas || enviado) {
      agregarSeccion(
        "Pruebas",
        [
          { etiqueta: "Filas", valor: String(pruebas.length) },
          { etiqueta: "Vo.Bo.", valor: voBo?.pruebas === true ? "Completo" : "Pendiente" },
        ],
        !enviado,
      )
    }
    if (conDocumento || conAviso || enviado) {
      agregarSeccion(
        "Documentación",
        [
          { etiqueta: "Documento", valor: documento.completo ? "Marcado" : "Sin marcar" },
          { etiqueta: "Aviso de versiones", valor: conAviso ? "Cargado" : "Sin cargar" },
          { etiqueta: "Vo.Bo.", valor: voBo?.documentacion === true ? "Completo" : "Pendiente" },
        ],
        !enviado,
      )
    }
    if (enviado) {
      const listos = [voBo.checklist, voBo.pruebas, voBo.documentacion].filter(Boolean).length
      agregarSeccion("Vo.Bo.", [{ etiqueta: "Verificado", valor: `${listos} de 3` }])
    }
  }

  // Dos rects son "el mismo" si no se mueven ni un pixel: animar de un rect a si mismo no
  // dispara ninguna transicion, asi que el fantasma se montaria y no se desmontaria nunca
  // (lo cubre igual el temporizador de TransformacionPaso, pero mejor no montarlo).
  function mismoRect(a: DOMRect, b: DOMRect): boolean {
    return (
      Math.abs(a.top - b.top) < 1 &&
      Math.abs(a.left - b.left) < 1 &&
      Math.abs(a.width - b.width) < 1 &&
      Math.abs(a.height - b.height) < 1
    )
  }

  // ◽ RESUMEN -- LA ANIMACION (opcional: se puede copiar el resumen sin esto).
  // Cada vez que "Siguiente"/"Continuar" agrega una seccion nueva al Resumen, el paso que se
  // acaba de completar se "transforma" en esa fila: mide el Card del formulario ANTES de que
  // la fila nueva exista, y un frame despues mide la fila real, para animar el fantasma de un
  // rect al otro (el fantasma es <TransformacionPaso> en FormularioImplantaciones.tsx -- es
  // puro JSX, lo unico de esto que se queda en el componente). No corre en el primer montaje
  // ni si el Resumen no esta montado (mobile): los dos refs los engancha el JSX.
  //
  // HOY ESTA APAGADA: el Card del formulario ya NO lleva "ref={cardRef}" (ver
  // FormularioImplantaciones.tsx), y todo este efecto esta gateado por "cardRef.current", asi
  // que no corre. Para prenderla, poner el ref de vuelta -- es una sola linea.
  const cardRef = useRef<HTMLDivElement>(null)
  const resumenRef = useRef<HTMLDivElement>(null)
  const seccionesAnteriorRef = useRef(0)
  const montadoRef = useRef(false)
  const [transformacion, setTransformacion] = useState<{ desde: DOMRect; hasta: DOMRect } | null>(null)

  useEffect(() => {
    if (!montadoRef.current) {
      montadoRef.current = true
      seccionesAnteriorRef.current = seccionesResumen.length
      return
    }
    if (seccionesResumen.length > seccionesAnteriorRef.current && cardRef.current) {
      const desde = cardRef.current.getBoundingClientRect()
      // Card sin tamaño (colapsado por una cadena de alturas incompleta, o todavia sin
      // layout): no hay nada que animar y un fantasma de 0x0 no transiciona.
      if (desde.width === 0 || desde.height === 0) {
        seccionesAnteriorRef.current = seccionesResumen.length
        return
      }
      const cuadro = requestAnimationFrame(() => {
        // querySelector por data-slot: depende de que el Resumen sea un Card de shadcn
        // NUEVO (los viejos no emiten data-slot). Si no lo encuentra, no anima y listo.
        const contenido = resumenRef.current?.querySelector('[data-slot="card-content"]')
        const filaNueva = contenido?.lastElementChild
        if (filaNueva) {
          const hasta = filaNueva.getBoundingClientRect()
          if (hasta.width > 0 && hasta.height > 0 && !mismoRect(desde, hasta)) {
            setTransformacion({ desde, hasta })
          }
        }
      })
      seccionesAnteriorRef.current = seccionesResumen.length
      return () => cancelAnimationFrame(cuadro)
    }
    seccionesAnteriorRef.current = seccionesResumen.length
  }, [seccionesResumen.length])

  function limpiarTransformacion() {
    setTransformacion(null)
  }

  return {
    accion,
    elegirAccion,
    empezarDeNuevo,

    // ◽ RESUMEN: todo este grupo.
    esEscritorio,
    resumenPanelRef,
    resumenColapsado,
    setResumenColapsado,
    alternarResumen,
    cardRef,
    resumenRef,
    transformacion,
    limpiarTransformacion,

    api,
    setApi,
    current,
    maxStep,
    irAPaso,
    anterior,

    // El flujo (que pasos hay y en que posicion) -- la pagina monta sus slides con esto y
    // pregunta indices con pasoDe/trasPaso, nunca escribe un numero de paso.
    // 📌 PASOS DINAMICOS: todo este grupo.
    llevaPaneles,
    pasos,
    ultimoPaso,
    pasoDe,
    trasPaso,
    desbloquearHasta,

    form,
    campos,
    camposAVistaPrevia,
    catalogoCompleto,
    responsablesCompletos,
    datosProyectoCompletos,
    formularioCompleto,
    hayAlMenosUnComponente,

    estadosQuery,
    sistemasQuery,
    responsablesQuery,
    ambientesQuery,
    tiposPruebaQuery,
    catalogosListos,

    solicitudesQuery,
    filtroEstadoId,
    setFiltroEstadoId,
    filtroSistemaId,
    setFiltroSistemaId,
    filtroAmbienteId,
    setFiltroAmbienteId,

    componentesNuevos,
    agregarComponenteNuevo,
    cambiarComponenteNuevo,
    quitarComponenteNuevo,
    crearImplantacionMutation,
    crearSolicitudConComponentes,
    crearOtra,
    // 🔳 CLONAR: todo este grupo.
    clonarAbierto,
    setClonarAbierto,
    clonarMutation,
    clonarDesde,

    plantillasChecklist,

    checklist,
    checklistAcciones,
    pruebas,
    pruebasAcciones,
    documento,
    setDocumento,
    aviso,
    setAviso,
    voBo,



    cadenaMutation,
    enviarCadena,
    continuarCadena,
    seccionesResumen, // ◽ RESUMEN

    listaIdInput,
    setListaIdInput,
    cambiarListaIdInput,
    buscarPorIdInput,
    elegirSolicitud,
    buscarSolicitudMutation,
    solicitudIdActual,
    baseline,

    componentesEditables,
    agregarComponenteEditable,
    cambiarComponenteEditable,
    quitarComponenteEditable,

    huboCambios,
    huboCambiosComponentes,
    hayAlgoQueGuardar,
    actualizarImplantacionMutation,
    guardarCambios,
    guardadoConfirmado,
    actualizarOtra,
    actualizarCargaMutation,


    guardarVerificacionMutation,

    consultarMutation,
    consultarOtra,
    cadenaLista,
  }
}

export type SolImplantacionFormApi = ReturnType<typeof useSolImplantacionForm>
