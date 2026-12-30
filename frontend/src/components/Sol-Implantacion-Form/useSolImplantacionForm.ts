import { useEffect, useRef, useState } from 'react'
import { traza } from '@/lib/traza'
import type { PanelImperativeHandle } from 'react-resizable-panels'
import { useForm, useStore } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast'
import {
  actualizarAvisoVersiones,
  actualizarDocumento,
  actualizarImplChecklistPorId,
  CATALOGOS_GENERALES_QUERY,
  crearImplantacionConComponentes,
  crearImplChecklistPorId,
  fetchImplantacionVerificacion,
  guardarSolNImplantacionPruebas,
  fetchSolicitudesImplantacion,
  fetchSolicitudImplantacionConComponete,
  fetchSolNImplVOBOPorId,
  consultarImplantacionResultadoPorId,
  crearPlantillaChecklist,
  PLANTILLAS_CHECKLIST_QUERY,
  createImplResultados,
  updateSolicitudImplantacion,
  updateSolNImplVOBOPorId,
} from '@/api/client'
import type {
  ImplantacionChecklistTemplateRequestDto,
  SolNImplantacionConComponentesDto,
  SolNImplantacionDto,
  SolNImplantacionResultadoDto,
  SolNImplantacionResultadoRequestDto,
  SolNImplantacionVOBODto,
  SolNImplantacionVOBORequestDto,
} from '@/api/types'
import type { CarouselApi } from '@/components/ui/carousel'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import {
  aInputDatetime,
  ambienteConPaneles,
  AVISO_VERSION_VACIO,
  CAMPOS_VACIOS,
  CHECKLIST_VACIO,
  camposYComponentesADto,
  COMPONENTE_VACIO,
  componenteValido,
  CORTE_ESCRITORIO,
  DOCUMENTO_VACIO,
  estadoInicialId,
  filaChecklistADto,
  filaPruebaADto,
  PASOS_GUARDABLES,
  pasosDe,
  PRUEBA_ITEM_VACIO,
  verificacionACampos,
  cascadaHabilita,
  firmasHasta,
  vistaDesdeCampos,
  vistaDesdeDto,
  voBoCompleto,
  type Accion,
  type AvisoVersionEditable,
  type CampoComponente,
  type CamposFormulario,
  type CatalogosParaVista,
  type ChecklistFilaEditable,
  type ComponenteEditable,
  type DocumentoEditable,
  type EstadoGuardado,
  type FirmaVoBo,
  type FilaResumen,
  type PasoCadena,
  type PasoGuardable,
  type PlantillasChecklistApi,
  type PruebaItemEditable,
  type SeccionResumen,
  type VeredictoVoBo,
  type ValorPrueba,
  type VistaImplantacion,
} from './types'

// 🧠 EL HOOK -- ARCHIVO COMPLETO: todo el estado, las queries y las mutaciones del wizard.
// FormularioImplantaciones.tsx no tiene estado propio: solo dibuja lo que sale de aca.
//
// Dos cosas que este archivo hace a proposito y conviene no "arreglar":
//
//  1. NO hay un objeto por catalogo escrito a mano. Habia seis bloques iguales de tres
//     lineas (`const estadosQuery = { data: ..., isLoading, isSuccess }`). Ahora hay UN
//     helper, catalogo(), y seis renglones. El tipo que devuelve, ConsultaCatalogo<T>, es
//     el mismo que piden todos los Campo*: por eso el DTO crudo del backend viaja sin
//     transformarse y el componente sabe que la PK de estado es idEstado y no id.
//
//  2. Lo que la pantalla EDITA no es el DTO del backend. Una fila de checklist recien
//     agregada no tiene etapa, estado ni responsable, y un DTO de request no admite esos
//     huecos: por eso existen ChecklistFilaEditable / PruebaItemEditable, y la conversion
//     pasa al guardar, en filaChecklistADto / filaPruebaADto (./types). Forzarlo con
//     `null as any` compilaba y mandaba basura al backend.
// ⭐ LA HUELLA DE UN PASO: la foto de lo que hay escrito, para comparar contra lo ultimo
// que se guardo. Si las dos no coinciden, el paso tiene algo SIN ENVIAR y el resumen lo
// pinta en ambar.
//
// Vive fuera del hook a proposito: la usan dos lugares -- el guardado y la carga de una
// solicitud existente -- y con dos copias de la formula bastaria que una cambiara para que
// el resumen mintiera.
//
// ❗ Se compara el CONTENIDO, no los ids: una fila recien creada recibe su id del backend y
//    eso no puede contar como "algo nuevo sin guardar". Por eso el idImplantacion va en 0:
//    es un relleno, no viaja a ningun lado.
interface DatosDePasos {
  checklist: ChecklistFilaEditable[]
  pruebas: PruebaItemEditable[]
  documento: DocumentoEditable
  aviso: AvisoVersionEditable
}

function huellaPaso(paso: PasoGuardable, d: DatosDePasos): string {
  switch (paso) {
    case 'checklist':
      return JSON.stringify(d.checklist.map((f) => filaChecklistADto(f, 0)))
    case 'pruebas':
      return JSON.stringify(d.pruebas.map((p) => filaPruebaADto(p, 0)))
    case 'documentacion':
      return JSON.stringify(d.documento)
    case 'aviso-versiones':
      return JSON.stringify(d.aviso)
  }
}

function huellasDe(d: DatosDePasos): Record<PasoGuardable, string> {
  return {
    checklist: huellaPaso('checklist', d),
    pruebas: huellaPaso('pruebas', d),
    documentacion: huellaPaso('documentacion', d),
    'aviso-versiones': huellaPaso('aviso-versiones', d),
  }
}

function huellasVacias(): Record<PasoGuardable, string | null> {
  return {
    checklist: null,
    pruebas: null,
    documentacion: null,
    'aviso-versiones': null,
  }
}

// ❗ ACA ESTABA idsDe(filas), que juntaba los ids no nulos de un array de filas. Servia
//    para dos cosas que ya no existen: llevar la lista de ids vivos del checklist (para
//    saber a quien pedirle el DELETE) y la misma lista para pruebas (que ni siquiera tiene
//    ids: su clave es compuesta). Sin DELETE no hay a quien borrar, y sin PK sustituta en
//    pruebas no hay id que juntar.

export function useSolImplantacionForm({
  accion: accionUrl,
  ambiente: ambienteUrl,
}: { accion?: Accion; ambiente?: string } = {}) {
  const queryClient = useQueryClient()

  const [accion, setAccion] = useState<Accion | null>(null)

  // --- Mecanica del carrusel ---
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
    if (api === undefined) return
    const carrusel = api
    function onSelect() {
      const indice = carrusel.selectedScrollSnap()
      // Nadie salta a un paso que todavia no se desbloqueo, ni arrastrando ni por teclado.
      if (indice > maxStepRef.current) {
        carrusel.scrollTo(maxStepRef.current)
        return
      }
      currentRef.current = indice
      setCurrent(indice)
    }
    onSelect()
    carrusel.on('select', onSelect)
    carrusel.on('reInit', onSelect)
    return () => {
      carrusel.off('select', onSelect)
      carrusel.off('reInit', onSelect)
    }
  }, [api])

  function irAPaso(indice: number) {
    if (indice > maxStepRef.current) return
    api?.scrollTo(indice)
  }

  function anterior() {
    api?.scrollTo(Math.max(current - 1, 0))
  }

  // ◽ RESUMEN -- el panel colapsable que lo contiene.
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

  // --- Los campos de la solicitud (TanStack Form) ---
  const form = useForm({ defaultValues: CAMPOS_VACIOS })
  const campos = useStore(form.store, (estado) => estado.values)

  // --- Validaciones derivadas ---
  const catalogoCompleto =
    campos.estadoId !== '' && campos.sistemaId !== '' && campos.ambienteId !== ''
  const responsablesCompletos =
    campos.responsableProyectoId !== '' &&
    campos.responsableDesarrolloId !== '' &&
    campos.responsableImplantacionId !== ''
  // La descripcion NO es opcional; la fecha real si (la solicitud todavia no se implanto).
  const datosProyectoCompletos =
    campos.proyecto.trim() !== '' &&
    campos.version.trim() !== '' &&
    campos.descripcion.trim() !== '' &&
    campos.fechaPlanteada !== ''

  // --- Catalogos: UNA query para los seis ---
  const catalogosQuery = useQuery(CATALOGOS_GENERALES_QUERY)

  // El helper del punto 1 del encabezado. `data` sale crudo del backend.
  function catalogo<T>(datos: T[] | undefined) {
    return {
      data: datos,
      isLoading: catalogosQuery.isLoading,
      isSuccess: catalogosQuery.isSuccess,
    }
  }

  const estadosQuery = catalogo(catalogosQuery.data?.lstCatEstado)
  const sistemasQuery = catalogo(catalogosQuery.data?.lstCatSistema)
  const responsablesQuery = catalogo(catalogosQuery.data?.lstCatResponsable)
  const ambientesQuery = catalogo(catalogosQuery.data?.lstCatAmbiente)
  const etapasQuery = catalogo(catalogosQuery.data?.lstCatEtapaImplantacion)
  const tiposPruebaQuery = catalogo(catalogosQuery.data?.lstCatTipoPrueba)
  const catalogosListos = catalogosQuery.isSuccess

  const catalogosParaVista: CatalogosParaVista = {
    estados: estadosQuery.data,
    sistemas: sistemasQuery.data,
    responsables: responsablesQuery.data,
    ambientes: ambientesQuery.data,
  }

  function camposAVistaPrevia(c: CamposFormulario): VistaImplantacion {
    return vistaDesdeCampos(c, catalogosParaVista)
  }

  // Los filtros de la lista. Viven aca arriba porque el de ambiente tambien decide cuantos
  // pasos tiene el flujo (ver llevaPaneles, abajo). Los tres guardan el ID del catalogo.
  const [filtroEstadoId, setFiltroEstadoId] = useState('')
  const [filtroSistemaId, setFiltroSistemaId] = useState('')
  const [filtroAmbienteId, setFiltroAmbienteId] = useState('')

  // 📌 PASOS DINAMICOS -- NUCLEO EN EL HOOK: el ambiente elegido decide si el flujo termina
  // en pruebas o sigue hasta el Vo.Bo.
  //
  // Son DOS fuentes, no una:
  //   - crear, o ya cargada una solicitud -> campos.ambienteId (el campo del formulario);
  //   - actualizar/consultar recien entrados -> filtroAmbienteId, porque elegirAccion()
  //     mete ahi el ambiente que se eligio en el menu, no en el formulario.
  // Mirar solo campos.ambienteId era el bug: "Actualizar en Desarrollo" mostraba igual los
  // pasos de Documentacion y Vo.Bo., porque el campo todavia estaba vacio.
  const ambienteActivoId =
    campos.ambienteId !== '' ? campos.ambienteId : filtroAmbienteId
  // El catalogo entra como segundo argumento porque el ambiente se decide por NOMBRE: su
  // id cambia segun con que datos se cargo la base (ver ambienteConPaneles).
  const llevaPaneles = ambienteConPaneles(ambienteActivoId, ambientesQuery.data)
  const conPaneles = llevaPaneles

  const pasos = pasosDe(accion, llevaPaneles)
  const ultimoPaso = Math.max(pasos.length - 1, 0)

  // 📌 PASOS DINAMICOS: la pantalla pregunta por el ID del paso, nunca por su numero.
  function pasoDe(paso: PasoCadena): number {
    return pasos.indexOf(paso)
  }

  function trasPaso(paso: PasoCadena): number {
    const i = pasos.indexOf(paso)
    if (i === -1) return 0
    return Math.min(i + 1, ultimoPaso)
  }

  // 📌 PASOS DINAMICOS: sin esto, cambiar de ambiente deja el carrusel en un paso que ya
  // no existe.
  const ultimoPasoRef = useRef(0)
  useEffect(() => {
    if (ultimoPasoRef.current === ultimoPaso) return
    ultimoPasoRef.current = ultimoPaso

    if (maxStepRef.current > ultimoPaso) {
      maxStepRef.current = ultimoPaso
      setMaxStep(ultimoPaso)
    }
    if (currentRef.current > ultimoPaso) {
      currentRef.current = ultimoPaso
      setCurrent(ultimoPaso)
      api?.scrollTo(ultimoPaso)
    }
  }, [ultimoPaso, api])

  function elegirAccion(nueva: Accion, ambienteInicial?: string) {
    setAccion(nueva)
    // 📌 ESTADO INICIAL: cada entrada a "crear" vuelve a pedirlo. Lo pone el efecto de
    // abajo y no esta linea, porque aca el catalogo puede estar todavia en vuelo.
    if (nueva === 'crear') {
      estadoInicialPuestoRef.current = false
    }
    if (ambienteInicial !== undefined && ambienteInicial !== '') {
      // Va al FILTRO, no al campo del formulario: en "actualizar"/"consultar" todavia no
      // hay solicitud elegida y el campo tiene que quedar vacio hasta que se cargue una.
      setFiltroAmbienteId(ambienteInicial)
      if (nueva === 'crear') {
        form.setFieldValue('ambienteId', ambienteInicial)
      }
    }
    // Cada entrada a una accion empieza SIN solicitud cargada. Si no se limpia, el
    // baseline de la consulta anterior sobrevive y vuelve a abrir la cadena entera.
    setBaseline(null)
    baselineIdRef.current = null
    maxStepRef.current = 0
    setMaxStep(0)
    setCurrent(0)
    currentRef.current = 0
    ultimoPasoRef.current = 0
    api?.scrollTo(0)
  }

  // 📌 ESTADO INICIAL DEL ALTA (ver ID_ESTADO_INICIAL en types.ts): el alta arranca con el
  // estado inicial ya elegido, buscado POR ID dentro del catalogo. Antes el campo nacia
  // vacio y el wizard no dejaba avanzar hasta que alguien eligiera a mano el unico valor
  // que tiene sentido en una solicitud que recien se crea.
  //
  // El ref hace que se ponga UNA vez por entrada a "crear": sin el, el efecto volveria a
  // escribirlo cada vez que el usuario elige el placeholder del <select> y no habria forma
  // de dejarlo vacio. Lo reinician elegirAccion() y crearOtra(), que son los dos lugares
  // donde empieza un alta nueva.
  const estadoInicialPuestoRef = useRef(false)

  function ponerEstadoInicial() {
    const inicial = estadoInicialId(estadosQuery.data)
    // Catalogo todavia sin cargar, o sin esa fila: no se toca el campo y se reintenta
    // cuando llegue (estadosQuery.data es dependencia del efecto).
    if (inicial === '') return
    form.setFieldValue('estadoId', inicial)
    estadoInicialPuestoRef.current = true
  }

  useEffect(() => {
    if (accion !== 'crear') return
    if (estadoInicialPuestoRef.current) return
    ponerEstadoInicial()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accion, estadosQuery.data])

  // La accion y el ambiente pueden llegar por la URL (?accion=&ambiente=) o por props
  // cuando la pantalla se inyecta debajo de un menu. Un solo efecto para los dos casos.
  const accionAplicadaRef = useRef<string | null>(null)
  useEffect(() => {
    // 🔎 TRAZA TEMPORAL: si esto no corre, accion se queda en null y pasosDe() devuelve [].
    traza("efecto accion/ambiente", {
      accionUrl: accionUrl ?? null,
      ambienteUrl: ambienteUrl ?? null,
      yaAplicado: accionAplicadaRef.current,
    })
    if (accionUrl === undefined) return
    const clave = `${accionUrl}|${ambienteUrl ?? ''}`
    if (accionAplicadaRef.current === clave) return
    accionAplicadaRef.current = clave
    elegirAccion(accionUrl, ambienteUrl)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accionUrl, ambienteUrl])

  // --- La lista de solicitudes ---
  const listaQuery = useQuery({
    queryKey: ['implantaciones'],
    queryFn: fetchSolicitudesImplantacion,
    staleTime: 10 * 1000,
  })

  // Los filtros se aplican sobre el DTO (que trae los catalogos como objeto, con su id) y
  // el resultado se aplana recien al final, para la pantalla.
  const listaFiltrada: SolNImplantacionDto[] = (listaQuery.data ?? []).filter(
    (s) => {
      if (filtroEstadoId !== '' && String(s.estado.idEstado) !== filtroEstadoId)
        return false
      if (
        filtroSistemaId !== '' &&
        String(s.sistema.idSistema) !== filtroSistemaId
      )
        return false
      if (filtroAmbienteId !== '' && String(s.ambiente.id) !== filtroAmbienteId)
        return false
      return true
    },
  )

  // Lo que consume CampoVistaDetalle: texto, no DTO. El DTO trae `estado` como OBJETO, y
  // meter un objeto en el JSX no lo dibuja -- revienta en runtime.
  const solicitudesQuery = {
    data: listaQuery.data === undefined ? undefined : listaFiltrada.map(vistaDesdeDto),
    isLoading: listaQuery.isLoading,
    error: (listaQuery.error ?? null) as Error | null,
  }

  // --- Componentes (IMPL_COMPONENTE) ---
  const [componentesNuevos, setComponentesNuevos] = useState<
    ComponenteEditable[]
  >([{ ...COMPONENTE_VACIO }])
  const [componentesEditables, setComponentesEditables] = useState<
    ComponenteEditable[]
  >([])
  const componentesOriginalRef = useRef<ComponenteEditable[]>([])

  function fabricarAccionesComponente(
    set: React.Dispatch<React.SetStateAction<ComponenteEditable[]>>,
  ) {
    return {
      agregar: () => set((previos) => [...previos, { ...COMPONENTE_VACIO }]),
      cambiar: (indice: number, campo: CampoComponente, valor: string) =>
        set((previos) =>
          previos.map((c, i) => (i === indice ? { ...c, [campo]: valor } : c)),
        ),
      // Siempre queda al menos una fila: la regla de negocio pide un componente minimo, y
      // una lista vacia no se puede volver a llenar sin el boton de agregar.
      quitar: (indice: number) =>
        set((previos) =>
          previos.length <= 1 ? previos : previos.filter((_, i) => i !== indice),
        ),
    }
  }

  const accionesNuevos = fabricarAccionesComponente(setComponentesNuevos)
  const accionesEditables = fabricarAccionesComponente(setComponentesEditables)

  // REGLA DE NEGOCIO: al menos un componente con nombre y version. La lista depende de la
  // accion: al crear son los nuevos, al editar los cargados.
  const componentesDeLaSolicitud =
    accion === 'crear' ? componentesNuevos : componentesEditables
  const componentesCompletos = componentesDeLaSolicitud.some(componenteValido)
  const formularioCompleto =
    catalogoCompleto &&
    responsablesCompletos &&
    datosProyectoCompletos &&
    componentesCompletos

  // --- Paneles de verificacion ---
  const [checklist, setChecklist] = useState<ChecklistFilaEditable[]>([])
  const [pruebas, setPruebas] = useState<PruebaItemEditable[]>([])
  const [documento, setDocumento] = useState<DocumentoEditable>({
    ...DOCUMENTO_VACIO,
  })
  const [aviso, setAviso] = useState<AvisoVersionEditable>({
    ...AVISO_VERSION_VACIO,
  })

  // 🚦 Paso de implantacion: el combo y el cuadro de texto. No son un "editable" como los
  //    otros porque no se precargan ni se comparan contra un baseline: cada envio es un
  //    cambio de estado nuevo que se apila en el historial, no una edicion de lo anterior.
  const [resultadoEstadoId, setResultadoEstadoId] = useState('')
  const [resultadoComentario, setResultadoComentario] = useState('')

  // Las acciones del checklist tienen la firma GENERICA que pide su editor: el valor de
  // cada campo depende del campo (los catalogos son objetos, el resto strings).
  const checklistAcciones = {
    agregar: () => setChecklist((previas) => [...previas, { ...CHECKLIST_VACIO }]),
    cambiar: <K extends keyof ChecklistFilaEditable>(
      indice: number,
      campo: K,
      valor: ChecklistFilaEditable[K],
    ) =>
      setChecklist((previas) =>
        previas.map((f, i) => (i === indice ? { ...f, [campo]: valor } : f)),
      ),
    quitar: (indice: number) =>
      setChecklist((previas) => previas.filter((_, i) => i !== indice)),
  }

  const pruebasAcciones = {
    agregar: () => setPruebas((previas) => [...previas, { ...PRUEBA_ITEM_VACIO }]),
    cambiar: (
      indice: number,
      campo: keyof PruebaItemEditable,
      valor: ValorPrueba,
    ) =>
      setPruebas((previas) =>
        previas.map((p, i) => (i === indice ? { ...p, [campo]: valor } : p)),
      ),
    quitar: (indice: number) =>
      setPruebas((previas) => previas.filter((_, i) => i !== indice)),
  }

  // --- Vo.Bo. (IMPL_VOBO) ---
  const [voBoId, setVoBoId] = useState<number | null>(null)
  const voBoQuery = useQuery({
    queryKey: ['vobo', voBoId],
    queryFn: () => (voBoId === null ? null : fetchSolNImplVOBOPorId(voBoId)),
    enabled: voBoId !== null,
    staleTime: 5 * 1000,
  })
  const voBo: SolNImplantacionVOBODto | null = voBoQuery.data ?? null

  // 🚦 LA PUERTA DEL VO.BO. Sin las tres banderas la cadena se corta en el paso 'vobo':
  // Implantacion y Aviso de versiones quedan inalcanzables.
  //
  // Es un TOPE, no una validacion de boton, porque hay tres formas de llegar a un paso -- el
  // stepper de arriba, el "Siguiente" del pie y arrastrar el carrusel -- y las tres pasan
  // por maxStep. Tocar solo el boton dejaba las otras dos abiertas.
  //
  // ⚠️ El tope tambien CIERRA: maxStep se mueve en los dos sentidos (ver el efecto de mas
  //    abajo). Sin eso, destildar "Documentacion completa" y guardar bajaba el Vo.Bo. a 2/3
  //    pero Implantacion seguia abierta, porque desbloquearHasta solo sabe crecer.
  //
  // Cuando el ambiente no lleva paneles no hay paso 'vobo' (pasoDe devuelve -1) y entonces
  // no hay nada que bloquear: el tope es el ultimo paso, como antes.
  const voBoListo = voBoCompleto(voBo)
  const indiceVoBo = pasoDe('vobo')
  const topePaso = indiceVoBo === -1 || voBoListo ? ultimoPaso : indiceVoBo

  // 📧 Que fue lo ultimo que se hizo con el Vo.Bo., para decidir si el bloque de correo se
  // dibuja y con que texto. null = en esta sesion todavia nadie firmo ni nego, asi que no
  // hay nada que avisar -- distinto de "las tres en false", que es tambien el estado
  // inicial de una solicitud que nadie toco.
  const [ultimoVoBo, setUltimoVoBo] = useState<'dado' | 'negado' | null>(null)

  const voBoMutation = useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number
      dto: SolNImplantacionVOBORequestDto
    }) => updateSolNImplVOBOPorId(id, dto),
    onSuccess: (data) => {
      queryClient.setQueryData(['vobo', voBoId], data)
    },
  })

  function actualizarVoBo(nuevo: SolNImplantacionVOBODto) {
    if (voBoId === null) return
    voBoMutation.mutate({
      id: voBoId,
      dto: {
        id: voBoId,
        pruebas: nuevo.pruebas,
        checklist: nuevo.checklist,
        documentacion: nuevo.documentacion,
      },
    })
  }

  // 🚦 DAR Y NEGAR EL VISTO BUENO. Las dos pasan por actualizarVoBo, que es el PUT que ya
  // existia y que hasta ahora no llamaba nadie.
  //
  // Firmar manda la cadena ENTERA hasta esa posicion, no solo la bandera propia: el backend
  // solo acepta prefijos, asi que un PUT con (f,t,f) se rechaza con 409. Como la cascada ya
  // garantiza que las anteriores estan firmadas, mandar el prefijo completo no pisa nada.
  function darVistoBueno(firma: FirmaVoBo) {
    if (voBoId === null) return
    setUltimoVoBo('dado')
    actualizarVoBo({ id: voBoId, ...firmasHasta(firma) })
  }

  // ❗ Negar baja LAS TRES, en cualquiera de los tres paneles. No es un efecto especial que
  //    yo agregue: documentacion se apoya en pruebas y pruebas en el checklist, asi que
  //    bajar una del medio deja la cadena sin ningun prefijo valido arriba. El texto del
  //    boton lo aclara, porque la sorpresa seria cara.
  function negarVistoBueno() {
    if (voBoId === null) return
    setUltimoVoBo('negado')
    actualizarVoBo({
      id: voBoId,
      checklist: false,
      pruebas: false,
      documentacion: false,
    })
  }

  // ¿Se puede firmar este panel ahora mismo? Dos condiciones, y cada una con su motivo:
  // que la cascada lo habilite, y que el panel no tenga nada escrito sin guardar -- firmar
  // lo deja en solo lectura, asi que lo pendiente se perderia.
  function estadoVistoBueno(firma: FirmaVoBo): {
    firmado: boolean
    habilitado: boolean
    motivo?: string
  } {
    const firmado = voBo !== null && voBo[firma]
    if (firmado) return { firmado: true, habilitado: true }

    if (!cascadaHabilita(firma, voBo)) {
      const previo = firma === 'pruebas' ? 'del checklist' : 'de las pruebas'
      return {
        firmado: false,
        habilitado: false,
        motivo: `Falta el visto bueno ${previo}: se firman en orden.`,
      }
    }
    if (estadoDePaso(firma).pendiente) {
      return {
        firmado: false,
        habilitado: false,
        motivo:
          'Hay cambios sin guardar en este panel. Guardalos antes de firmar: el visto bueno lo deja en sólo lectura.',
      }
    }
    return { firmado: false, habilitado: true }
  }

  // --- Crear: POST de la solicitud + sus componentes ---
  //
  // El DTO se arma ADENTRO del mutationFn, no antes: asi cualquier throw de armado queda
  // en la mutacion (query-core convierte un throw sincronico del mutationFn en promesa
  // rechazada) y sale por el Alert que ya esta en pantalla, en vez de explotar sin manejar
  // en el onClick.
  const crearImplantacionMutation = useMutation({
    mutationFn: () =>
      crearImplantacionConComponentes(
        camposYComponentesADto(campos, componentesNuevos, 0),
      ),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['implantaciones'] })
      setSolicitudIdActual(data.implantacion.idImplantacion)
      setVoBoId(data.implantacion.idImplantacion)
      // Creada la solicitud, TODA la cadena queda a la vista de una sola vez: ya hay
      // id_implantacion, que es lo unico que los paneles necesitaban esperar.
      //
      // El boton "Continuar con el checklist" del paso de confirmacion sigue estando y
      // sigue sirviendo: ahora lleva al checklist en vez de desbloquearlo, que es lo que
      // hace tambien el stepper de arriba. Son dos caminos al mismo paso, no uno solo.
      desbloquearHasta(topePaso)
    },
  })

  function crearSolicitudConComponentes() {
    if (!formularioCompleto) return
    crearImplantacionMutation.mutate()
  }

  // --- Elegir / cargar una solicitud ---
  const [listaIdInput, setListaIdInput] = useState('')
  const [solicitudIdActual, setSolicitudIdActual] = useState<number | null>(null)
  const [baseline, setBaseline] = useState<CamposFormulario | null>(null)
  const baselineIdRef = useRef<number | null>(null)

  const buscarSolicitudMutation = useMutation({
    mutationFn: (id: number) => fetchSolicitudImplantacionConComponete(id),
  })

  // --- 🚦 SOL_N_IMPLANTACION_RESULTADO: historial de cambios de estado ---
  //
  // El {id} del GET es el de la SOLICITUD y devuelve la lista entera, no una fila.
  // 🪓 Slice de resultado: el historial y el alta de un cambio de estado.
  const resultadosQuery = useQuery({
    queryKey: ['resultados', solicitudIdActual],
    queryFn: () =>
      solicitudIdActual === null
        ? []
        : consultarImplantacionResultadoPorId(solicitudIdActual),
    enabled: solicitudIdActual !== null,
    staleTime: 5 * 1000,
  })
  const resultados: SolNImplantacionResultadoDto[] = resultadosQuery.data ?? []

  const registrarResultadoMutation = useMutation({
    mutationFn: (dto: SolNImplantacionResultadoRequestDto) =>
      createImplResultados(dto),
    onSuccess: () => {
      // El comentario se limpia pero el combo NO: deja a la vista el estado que quedo
      // vigente, que es justo lo que el paso tiene que mostrar al volver a entrar.
      setResultadoComentario('')
      void queryClient.invalidateQueries({
        queryKey: ['resultados', solicitudIdActual],
      })
      // El backend tambien movio SOL_N_IMPLANTACION.ID_ESTADO. Se refleja en el formulario
      // para que el "estado actual" de arriba no quede mostrando el anterior: al recargar
      // sale de la solicitud igual, pero sin esto habria que recargar para verlo.
      form.setFieldValue('estadoId', resultadoEstadoId)
      toast.add({
        type: 'success',
        title: 'Estado actualizado',
        description: 'El cambio quedo registrado en el historial.',
      })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'No se pudo actualizar el estado',
        description: error instanceof Error ? error.message : String(error),
      })
    },
  })

  const resultadoListoParaGuardar =
    solicitudIdActual !== null &&
    resultadoEstadoId !== '' &&
    resultadoComentario.trim() !== ''

  function registrarResultado() {
    if (!resultadoListoParaGuardar || solicitudIdActual === null) return
    const estado = (catalogosQuery.data?.lstCatEstado ?? []).find(
      (e) => String(e.idEstado) === resultadoEstadoId,
    )
    if (estado === undefined) return
    registrarResultadoMutation.mutate({
      idImplantacion: solicitudIdActual,
      idEstado: estado,
      comentario: resultadoComentario,
    })
  }

  // ⭐ ACTUALIZAR: traer los paneles que la solicitud YA tiene guardados.
  //
  // Es el prerrequisito del PUT. El PUT reemplaza con lo recibido, asi que si los editores
  // arrancaran vacios -- como arrancaban antes de que existiera este GET -- el primer envio
  // borraria el checklist y las pruebas que la solicitud ya tenia.
  //
  // El Vo.Bo. y la grilla importada vienen en la misma respuesta, asi que se siembran en la
  // cache y sus pasos las muestran sin pedir nada mas.
  const cargarVerificacionMutation = useMutation({
    mutationFn: (id: number) => fetchImplantacionVerificacion(id),
    onSuccess: (data) => {
      const cargado = verificacionACampos(data)
      setChecklist(cargado.checklist)
      setPruebas(cargado.pruebas)
      setDocumento(cargado.documento)
      setAviso(cargado.aviso)
      // ⭐ Lo recien cargado ES, por definicion, lo que el backend ya tiene: se registra
      // como guardado para que el resumen no arranque marcando los cuatro pasos en ambar
      // antes de que el usuario toque nada.
      //
      // ❗ ACA SE ANOTABAN ADEMAS idsChecklistRef e idsPruebasRef, la lista de ids que el
      //    backend ya tenia, para poder pedir el DELETE de las filas que el usuario sacara
      //    de la pantalla. No hay mas DELETE, asi que no hay nada que anotar: cada fila ya
      //    se trae puesto si viene de la base (el checklist en su `id`, las pruebas en
      //    `guardada`), que es lo unico que la pantalla necesita.
      setHuellaGuardada(huellasDe(cargado))
      queryClient.setQueryData(['vobo', data.idImplantacion], data.voBo)
      // Lo mismo con la grilla importada: viene en esta respuesta, así que el panel de
      // importación la encuentra en la caché y se ahorra su propio GET.
      // Guardado condicional: produccion no manda este campo, y setQueryData(undefined)
      // en Query v5 es un no-op silencioso que deja la cache a medias.
      if (data.documentosImportados !== undefined) {
        queryClient.setQueryData(
          ['documentosImportados', data.idImplantacion],
          data.documentosImportados,
        )
      }
    },
  })

  function elegirSolicitud(id: number) {
    setSolicitudIdActual(id)
    setVoBoId(id)
    buscarSolicitudMutation.mutate(id)
    cargarVerificacionMutation.mutate(id)
  }

  // Al tocar el campo se borra el error de la busqueda anterior. Sin esto, "No se encontro
  // esa solicitud" quedaba pegado aunque el input ya tuviera otro numero: el error vive en
  // la mutacion, que nadie reseteaba.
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

  // Volcar el DTO cargado al formulario. Los selects guardan ids como string, asi que cada
  // catalogo anidado aporta su propia PK.
  function dtoACampos(s: SolNImplantacionDto): CamposFormulario {
    return {
      estadoId: String(s.estado.idEstado),
      sistemaId: String(s.sistema.idSistema),
      responsableProyectoId: String(s.responsableProyecto.idResponsable),
      responsableDesarrolloId: String(s.responsableDesarrollo.idResponsable),
      responsableImplantacionId: String(s.responsableImplantacion.idResponsable),
      ambienteId: String(s.ambiente.id),
      proyecto: s.proyecto,
      version: s.version,
      descripcion: s.descripcion ?? '',
      fechaPlanteada: aInputDatetime(s.fechaImplantacionPlaneada),
      fechaReal: aInputDatetime(s.fechaImplantacionReal),
    }
  }

  function cargarSolicitud(dto: SolNImplantacionConComponentesDto) {
    const nuevos = dtoACampos(dto.implantacion)
    // keepDefaultValues NO es opcional aca, aunque lo parezca.
    //
    // form.reset(valores) hace DOS cosas: pone los valores en el store Y reemplaza
    // options.defaultValues por ellos. Lo segundo es veneno con useForm: el hook re-aplica
    // las options del componente en CADA render, y update() resetea el store cuando los
    // defaultValues que recibe no coinciden con los que tenia guardados. Como el componente
    // siempre pasa CAMPOS_VACIOS, el render siguiente al reset veia "defaultValues
    // cambiaron" y volvia a vaciar el formulario.
    //
    // El sintoma era enganoso: la solicitud SI se cargaba (el stepper avanzaba y
    // desbloqueaba los pasos, porque eso es estado de React), pero los campos y el resumen
    // quedaban vacios. Con keepDefaultValues los defaults siguen siendo CAMPOS_VACIOS,
    // update() no encuentra diferencia y los valores cargados sobreviven.
    //
    // No se pierde nada: el "valor original" contra el que se detectan cambios es
    // `baseline`, que mantiene este hook, no los defaultValues de la libreria.
    form.reset(nuevos, { keepDefaultValues: true })
    setBaseline(nuevos)
    const cargados: ComponenteEditable[] =
      dto.componentes.length === 0
        ? [{ ...COMPONENTE_VACIO }]
        : dto.componentes.map((c) => ({
            id: c.id,
            componente: c.componente,
            version: c.version,
            ubicacion: c.ubicacion,
          }))
    setComponentesEditables(cargados)
    componentesOriginalRef.current = cargados
  }

  // Se guarda contra el id de la solicitud ELEGIDA y no contra solicitudIdActual: ese
  // estado lo reasigna la propia carga, y comparar contra el reentraria en bucle.
  useEffect(() => {
    if (accion !== 'actualizar' && accion !== 'consultar') return
    if (!buscarSolicitudMutation.isSuccess) return
    if (!catalogosListos) return
    const dto = buscarSolicitudMutation.data
    const id = dto.implantacion.idImplantacion
    if (baselineIdRef.current === id) return
    baselineIdRef.current = id

    cargarSolicitud(dto)
    // Toda la cadena queda a la vista de una sola vez: la solicitud ya existe, no hay nada
    // que esperar para mirar sus paneles.
    desbloquearHasta(topePaso)
    api?.scrollTo(pasoDe('registro'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    accion,
    buscarSolicitudMutation.isSuccess,
    buscarSolicitudMutation.data,
    catalogosListos,
  ])

  // Los nombres que usa la pantalla para distinguir las dos cargas. En produccion es LA
  // MISMA mutacion (un solo GET con componentes): los alias existen para que el JSX siga
  // leyendose por accion, no para que haya dos requests.
  const actualizarCargaMutation = buscarSolicitudMutation
  const consultarMutation = buscarSolicitudMutation

  // Con una solicitud ya cargada, TODOS sus pasos siguen a la vista aunque el ambiente
  // acabe de agregar dos. El efecto de arriba solo recorta cuando sobran pasos; este
  // acompaña cuando aparecen. Sin el, cargar una solicitud de produccion dejaba
  // Documentacion y Vo.Bo. bloqueados: cuando corrio la carga, llevaPaneles todavia era
  // false (el ambiente lo pone el form.reset de esa misma carga, un render despues).
  //
  // ⚠️ Solo corre en las acciones que CARGAN una solicitud. En "crear" la cadena se abre
  // paso a paso (el alta desbloquea hasta confirmar-creacion, y de ahi sigue el boton
  // "Continuar con el checklist"), asi que este efecto no tiene nada que hacer ahi. Sin
  // esta guarda, entrar a "crear" viniendo de "consultar" dejaba baselineIdRef con el id
  // anterior, y el primer cambio de ultimoPaso -- elegir el ambiente, que es lo primero que
  // pasa en el alta -- desbloqueaba el alta ENTERA sin tocar ningun boton.
  useEffect(() => {
    if (accion !== 'actualizar' && accion !== 'consultar') return
    if (baselineIdRef.current === null) return
    desbloquearHasta(topePaso)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accion, topePaso, baseline])

  // 🚦 LA PUERTA DEL VO.BO., el lado que cierra. desbloquearHasta() solo crece, asi que el
  // recorte va aparte -- es el mismo recorte que el de ultimoPaso de mas arriba, pero
  // disparado por el Vo.Bo. en vez de por el ambiente.
  useEffect(() => {
    if (maxStepRef.current <= topePaso) return
    maxStepRef.current = topePaso
    setMaxStep(topePaso)
    if (currentRef.current > topePaso) {
      currentRef.current = topePaso
      setCurrent(topePaso)
      api?.scrollTo(topePaso)
    }
  }, [topePaso, api])

  const huboCambios =
    baseline !== null && JSON.stringify(campos) !== JSON.stringify(baseline)
  const huboCambiosComponentes =
    JSON.stringify(componentesEditables) !==
    JSON.stringify(componentesOriginalRef.current)
  const hayAlgoQueGuardar = huboCambios || huboCambiosComponentes

  // --- Actualizar: PUT de la solicitud ---
  const [guardadoConfirmado, setGuardadoConfirmado] = useState(false)
  const actualizarImplantacionMutation = useMutation({
    mutationFn: () => {
      if (solicitudIdActual === null) {
        throw new Error('No hay ninguna solicitud elegida para guardar')
      }
      return updateSolicitudImplantacion(
        solicitudIdActual,
        camposYComponentesADto(campos, componentesEditables, solicitudIdActual),
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['implantaciones'] })
      setBaseline(campos)
      componentesOriginalRef.current = componentesEditables
      setGuardadoConfirmado(true)
    },
  })

  function guardarCambios() {
    if (!hayAlgoQueGuardar || !formularioCompleto) return
    setGuardadoConfirmado(false)
    actualizarImplantacionMutation.mutate()
  }

  // --- Clonar: no hay endpoint de clonado, se arma en el front ---
  //
  // Es el MISMO GET que usa "elegir solicitud" (solicitud + componentes); la unica
  // diferencia es que el resultado entra al formulario SIN id: ni el de la solicitud ni los
  // de sus componentes. Asi el POST que sigue crea una nueva y no pisa la original.
  const [clonarAbierto, setClonarAbierto] = useState(false)
  const clonarMutation = useMutation({
    mutationFn: (id: number) => fetchSolicitudImplantacionConComponete(id),
    onSuccess: (dto) => {
      const copia = dtoACampos(dto.implantacion)
      // La fecha real no se clona: la copia todavia no se implanto.
      // keepDefaultValues por el mismo motivo que en cargarSolicitud(): sin el, el render
      // siguiente borra la copia entera y el formulario de alta queda en blanco.
      form.reset({ ...copia, fechaReal: '' }, { keepDefaultValues: true })
      setComponentesNuevos(
        dto.componentes.length === 0
          ? [{ ...COMPONENTE_VACIO }]
          : dto.componentes.map((c) => ({
              id: null,
              componente: c.componente,
              version: c.version,
              ubicacion: c.ubicacion,
            })),
      )
      setClonarAbierto(false)
    },
  })

  function clonarDesde(id: number) {
    clonarMutation.mutate(id)
  }

  // --- 📋 PLANTILLAS DE CHECKLIST ---
  //
  // 👀 Apagadas: client.ts solo tiene fetchSolNImplChecklistTemplPorId (UNA plantilla por
  // id). Faltan el listado y el guardado, asi que el contrato se devuelve completo pero con
  // `noDisponible` lleno: el editor dibuja el bloque, lo muestra apagado con el motivo, y
  // el dia que existan los endpoints se cambia SOLO este objeto.
  const [errorPlantilla, setErrorPlantilla] = useState<string | null>(null)
  // 📋 PLANTILLAS DE CHECKLIST -- ya conectadas. El stub que vivia aca decia "todavia no
  // hay endpoint": si los habia, y la tabla se rehizo para que coincidan
  // (IMPL_CHECKLIST_TEMPLATE pasó a agruparse por ETAPA, como en proyectoDebut).
  const [plantillaGuardada, setPlantillaGuardada] = useState<string | null>(null)
  const plantillasQuery = useQuery(PLANTILLAS_CHECKLIST_QUERY)
  const etapasCatalogo = catalogosQuery.data?.lstCatEtapaImplantacion ?? []

  const crearPlantillaMutation = useMutation({
    mutationFn: (dto: ImplantacionChecklistTemplateRequestDto) =>
      crearPlantillaChecklist(dto),
    onSuccess: (data) => {
      setErrorPlantilla(null)
      setPlantillaGuardada(data.etapaImplantacion)
      queryClient.invalidateQueries({
        queryKey: PLANTILLAS_CHECKLIST_QUERY.queryKey,
      })
    },
    onError: (error: Error) => {
      setPlantillaGuardada(null)
      setErrorPlantilla(error.message)
    },
  })

  // ⭐ APLICAR AGREGA, no reemplaza: las filas de la plantilla se suman a las que ya estan
  // cargadas. Pisarlas tiraria trabajo sin aviso, y el boton dice "Agregar filas".
  //
  // La ETAPA viene puesta de fabrica -- la plantilla ES de una etapa --, asi que el usuario
  // se ahorra elegirla fila por fila. Es la mitad del "comprar los tornillos hechos".
  function aplicarPlantillaChecklist(idEtapaImplantacion: number) {
    const plantilla = plantillasQuery.data?.find(
      (p) => p.idEtapaImplantacion === idEtapaImplantacion,
    )
    if (plantilla === undefined) {
      setErrorPlantilla('Esa plantilla ya no está en el catálogo.')
      return
    }
    const etapa = etapasCatalogo.find((e) => e.id === idEtapaImplantacion) ?? null
    setErrorPlantilla(null)
    setPlantillaGuardada(null)
    setChecklist((previas) => [
      ...previas,
      ...plantilla.filas.map((fila) => ({
        ...CHECKLIST_VACIO,
        idEtapaImplantacion: etapa,
        seccion: fila.seccion,
        actividad: fila.actividad,
        descripcion: fila.descripcion,
        conexion: fila.conexion,
        comentario: fila.comentario ?? '',
      })),
    ])
  }

  function guardarPlantillaChecklist(
    idEtapaImplantacion: string,
    filas: ChecklistFilaEditable[],
  ) {
    const idEtapa = Number(idEtapaImplantacion)
    if (!Number.isInteger(idEtapa) || idEtapa <= 0) {
      setErrorPlantilla('Elegí la etapa a la que va la plantilla.')
      return
    }
    // Solo los cinco campos de texto: el estado y el responsable son de CADA solicitud, no
    // de la plantilla, y la etapa viaja en el padre.
    crearPlantillaMutation.mutate({
      idEtapaImplantacion: idEtapa,
      filas: filas.map((fila) => ({
        seccion: fila.seccion,
        actividad: fila.actividad,
        descripcion: fila.descripcion,
        conexion: fila.conexion,
        comentario: fila.comentario.trim() === '' ? null : fila.comentario,
      })),
    })
  }

  const plantillasChecklist: PlantillasChecklistApi = {
    query: {
      data: plantillasQuery.data?.map((p) => ({
        idEtapaImplantacion: p.idEtapaImplantacion,
        etapaImplantacion: p.etapaImplantacion,
        cantidadFilas: p.filas.length,
      })),
      isLoading: plantillasQuery.isLoading,
    },
    etapas: etapasCatalogo.map((e) => ({ id: e.id, nombre: e.nombre })),
    aplicar: aplicarPlantillaChecklist,
    guardar: guardarPlantillaChecklist,
    trabajando: crearPlantillaMutation.isPending,
    error: errorPlantilla,
    guardada: plantillaGuardada,
    // 👀 Se apaga sola si la tabla esta vacia: la pantalla no puede ofrecer plantillas que
    // no existen, y el motivo le dice al usuario que hay que cargarlas, no que falle algo.
    noDisponible:
      !plantillasQuery.isLoading && (plantillasQuery.data?.length ?? 0) === 0
        ? 'Todavía no hay plantillas de checklist cargadas. Se pueden crear guardando unas filas como plantilla, o sembrando IMPL_CHECKLIST_TEMPLATE.'
        : null,
  }

  // --- ⭐ EL "HTTP 2": UN GUARDADO POR PASO ---
  //
  // Ya NO hay envio agregado. Cada paso dinamico se guarda SOLO, con su propio boton,
  // contra su propio endpoint del contrato de produccion:
  //
  //   checklist        POST/PUT/DELETE /solicitudesImplChecklist       (una request por fila)
  //   pruebas          POST/PUT/DELETE /solicitudesNImplPruebas        (una request por fila)
  //   documentacion    PUT /solicitudesNImplDocumento/{solicitud}      (upsert 1:1)
  //   aviso-versiones  PUT /solicitudesImplAvisoVersiones/{solicitud}  (upsert 1:1)
  //
  // El Vo.Bo. NO se guarda desde aca: se firma aparte, panel por panel. Antes el backend lo
  // recalculaba en CADA uno de esos
  // guardados, asi que al terminar se invalida su query y vuelve solo.
  //
  // ❗ LO QUE SE PIERDE frente al envio agregado, y conviene tenerlo presente: la
  //    transaccionalidad. En checklist y en pruebas, si una fila falla, las anteriores YA
  //    quedaron guardadas. Lo que lo hace tolerable es que reintentar no duplica nada: la
  //    fila de checklist se queda con su id en pantalla y la siguiente vuelta la ACTUALIZA,
  //    y la de pruebas directamente no tiene id -- su clave sale del propio contenido
  //    (idImplantacion + idTipoPrueba), asi que el POST es un upsert idempotente.

  // ❗ ACA ESTABAN idsChecklistRef e idsPruebasRef: los ids que el backend ya tenia para
  //    esta solicitud, recordados aparte del array editable para que, si el usuario sacaba
  //    una fila de la pantalla, quedara con que pedirle el DELETE. Los dos se fueron con los
  //    DELETE. Hoy una fila guardada no se puede sacar: Quitar solo funciona en las que
  //    todavia no viajaron.

  const [huellaGuardada, setHuellaGuardada] = useState(huellasVacias)

  // 📧 La señal para el aviso automatico: QUE paso se acaba de guardar, y CUANDO. La marca
  // de tiempo es lo que distingue dos guardados seguidos del mismo paso -- sin ella, un
  // re-render volveria a disparar el correo del guardado anterior.
  const [ultimoGuardado, setUltimoGuardado] = useState<{
    paso: PasoGuardable
    marca: number
  } | null>(null)

  function datosDePasos(): DatosDePasos {
    return { checklist, pruebas, documento, aviso }
  }

  function huellaDe(paso: PasoGuardable): string {
    return huellaPaso(paso, datosDePasos())
  }

  // ¿Hay algo que mandar en este paso? Con todo vacio el boton no tiene nada que hacer.
  //
  // ❗ ANTES para checklist y pruebas tambien contaba el caso "habia filas guardadas y el
  //    usuario las borro todas": no quedaba nada escrito, pero si habia algo que mandar (los
  //    DELETE). Ese caso ya no existe -- sin DELETE, una fila guardada no se puede sacar --
  //    asi que alcanza con mirar si hay alguna fila completa.
  function hayAlgoEn(paso: PasoGuardable): boolean {
    switch (paso) {
      case 'checklist':
        return checklist.some((f) => filaChecklistADto(f, 0) !== null)
      case 'pruebas':
        return pruebas.some((p) => filaPruebaADto(p, 0) !== null)
      case 'documentacion':
        return documento.completo || documento.comentario.trim() !== ''
      case 'aviso-versiones':
        return aviso.reporte.trim() !== ''
    }
  }

  function idDeLaSolicitud(): number | null {
    return (
      crearImplantacionMutation.data?.implantacion.idImplantacion ??
      solicitudIdActual
    )
  }

  // Las filas incompletas NO viajan: filaChecklistADto() devuelve null con el mismo criterio
  // con el que la pantalla las marca en ambar, asi que el usuario ya sabe por que no salen.
  async function guardarFilasChecklist(id: number): Promise<void> {
    const actualizadas = [...checklist]
    for (let i = 0; i < actualizadas.length; i++) {
      const fila = actualizadas[i]
      const dto = filaChecklistADto(fila, id)
      if (dto === null) continue
      if (fila.id === null) {
        // La fila se queda con el id que le dio el backend: al reintentar se ACTUALIZA en
        // vez de duplicarse.
        const creada = await crearImplChecklistPorId(dto)
        actualizadas[i] = { ...fila, id: creada.id }
      } else {
        await actualizarImplChecklistPorId(fila.id, dto)
      }
    }
    setChecklist(actualizadas)
  }

  // 🔑 UN SOLO UPSERT POR FILA, sin distinguir crear de actualizar.
  //
  // IMPL_PRUEBAS tiene clave primaria COMPUESTA (ID_IMPLANTACION, ID_TIPO_PRUEBA), y el DTO
  // ya manda las dos: con eso el backend sabe solo si la fila existe. No hay id de fila que
  // recordar, ni POST contra PUT que elegir.
  //
  // ❗ ACA HABIA, ademas de ese if, una pasada de DELETE AL PRINCIPIO contra idsPruebasRef,
  //    y el comentario explicaba que el orden no era cosmetico: con la pareja como UNIQUE,
  //    borrar la fila del tipo A y agregar otra del mismo tipo chocaba si se creaba antes de
  //    borrar. Ese problema desaparecio por los dos lados -- no hay DELETE, y la pareja es la
  //    PK, asi que "otra fila del mismo tipo" ES la misma fila y el upsert la pisa.
  async function guardarFilasPruebas(id: number): Promise<void> {
    const actualizadas = [...pruebas]
    for (let i = 0; i < actualizadas.length; i++) {
      const fila = actualizadas[i]
      const dto = filaPruebaADto(fila, id)
      if (dto === null) continue
      await guardarSolNImplantacionPruebas(dto)
      // Queda marcada como venida de la base: su <select> de tipo se bloquea y Quitar se
      // deshabilita, porque de aca en mas cambiarle el tipo seria crear OTRA fila y dejar
      // esta huerfana, y no hay DELETE con que limpiarla.
      actualizadas[i] = { ...fila, guardada: true }
    }
    setPruebas(actualizadas)
  }

  // ⭐ UNA sola mutacion para los cuatro pasos, con el paso como variable. Asi
  // estadoDePaso() puede decir CUAL esta guardando (mutation.variables) sin cuatro
  // mutaciones iguales copiadas.
  const guardarPasoMutation = useMutation({
    mutationFn: async (paso: PasoGuardable) => {
      const id = idDeLaSolicitud()
      if (id === null || id === undefined) {
        throw new Error(
          'Todavía no hay una solicitud a la que colgarle este paso',
        )
      }
      // La huella se saca ANTES de los await: es la foto de lo que se esta por mandar, y es
      // la que queda registrada como guardada si todo sale bien.
      const huella = huellaDe(paso)
      if (paso === 'checklist') {
        await guardarFilasChecklist(id)
      } else if (paso === 'pruebas') {
        await guardarFilasPruebas(id)
      } else if (paso === 'documentacion') {
        // 🔁 El id va en el CUERPO, no en la ruta: es la forma de produccion para los
        //    paneles. Ver actualizarDocumento() en client.ts.
        await actualizarDocumento({
          id,
          completo: documento.completo,
          comentario: documento.comentario,
        })
      } else {
        // 🔁 Idem: {id, reporte} en el cuerpo.
        await actualizarAvisoVersiones({ id, reporte: aviso.reporte })
      }
      return { paso, huella }
    },
    onSuccess: ({ paso, huella }) => {
      setHuellaGuardada((previo) => ({ ...previo, [paso]: huella }))
      setUltimoGuardado({ paso, marca: Date.now() })
      // Se lo vuelve a pedir en vez de adivinarlo. Guardar un panel ya NO mueve las
      // banderas -- las mueve la firma --, pero la invalidacion se queda igual: es barata y
      // cubre que otro haya firmado mientras este usuario editaba.
      //
      // El aviso de versiones queda afuera a proposito: no es ninguno de los tres paneles
      // que se firman.
      if (voBoId !== null && paso !== 'aviso-versiones') {
        void queryClient.invalidateQueries({ queryKey: ['vobo', voBoId] })
      }
      void queryClient.invalidateQueries({ queryKey: ['implantaciones'] })
    },
  })

  function guardarPaso(paso: PasoGuardable) {
    guardarPasoMutation.mutate(paso)
  }

  function estadoDePaso(paso: PasoGuardable): EstadoGuardado {
    const esteEnVuelo = guardarPasoMutation.variables === paso
    const hayAlgo = hayAlgoEn(paso)
    const alDia = huellaGuardada[paso] === huellaDe(paso)
    return {
      pendiente: hayAlgo && !alDia,
      hayAlgo,
      guardando: guardarPasoMutation.isPending && esteEnVuelo,
      error:
        guardarPasoMutation.isError && esteEnVuelo
          ? (guardarPasoMutation.error as Error).message
          : null,
      guardado: alDia && huellaGuardada[paso] !== null,
    }
  }

  // ⭐ Mientras vuela un guardado, la navegacion entera queda bloqueada -- igual que
  // antes con el envio agregado, pero ahora dura lo que dura UN paso.
  const guardandoAlgo = guardarPasoMutation.isPending

  // ¿Queda algun paso con algo escrito sin enviar? Lo usa el cierre para avisar antes de
  // salir.
  const hayPasosSinGuardar = PASOS_GUARDABLES.some(
    (paso) => estadoDePaso(paso).pendiente,
  )

  // 🚦 El "Siguiente" del pie tampoco salta la puerta del Vo.Bo.: el destino se recorta al
  // tope. El boton del paso 'vobo' ademas se dibuja deshabilitado con el motivo a la vista
  // (FormularioImplantaciones), asi que esto es el cinturon, no el unico freno.
  function continuarCadena(siguientePaso: number) {
    const destino = Math.min(siguientePaso, topePaso)
    desbloquearHasta(destino)
    api?.scrollTo(destino)
  }

  // ¿Ya hay una solicitud cargada para mostrar sus pasos de verificacion?
  const cadenaLista =
    accion === 'crear'
      ? crearImplantacionMutation.isSuccess
      : buscarSolicitudMutation.isSuccess

  // --- Reinicios ---
  function resetearPaneles() {
    setChecklist([])
    setPruebas([])
    setDocumento({ ...DOCUMENTO_VACIO })
    setAviso({ ...AVISO_VERSION_VACIO })
    setVoBoId(null)
    // ❗ ACA SE LIMPIABAN idsChecklistRef e idsPruebasRef. Era importante: sin eso, una
    //    solicitud nueva heredaba los ids de la anterior y el primer Guardar intentaba
    //    borrar filas ajenas. Los dos refs ya no existen, y con ellos se fue esa trampa.
    setHuellaGuardada(huellasVacias())
    setUltimoGuardado(null)
    guardarPasoMutation.reset()
    setErrorPlantilla(null)
  }

  function crearOtra() {
    form.reset(CAMPOS_VACIOS)
    // 📌 ESTADO INICIAL: el reset deja el campo vacio, asi que el alta siguiente lo
    // recupera aca mismo. actualizarOtra() NO lo hace: ahi el estado lo trae la solicitud
    // que se cargue.
    estadoInicialPuestoRef.current = false
    ponerEstadoInicial()
    setComponentesNuevos([{ ...COMPONENTE_VACIO }])
    setSolicitudIdActual(null)
    // Misma limpieza que en elegirAccion(): un alta nueva no arrastra la solicitud que se
    // haya cargado antes, que es lo que reabria la cadena entera.
    setBaseline(null)
    baselineIdRef.current = null
    crearImplantacionMutation.reset()
    resetearPaneles()
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
  }

  function actualizarOtra() {
    form.reset(CAMPOS_VACIOS)
    setComponentesEditables([])
    componentesOriginalRef.current = []
    setSolicitudIdActual(null)
    setBaseline(null)
    baselineIdRef.current = null
    setListaIdInput('')
    setGuardadoConfirmado(false)
    buscarSolicitudMutation.reset()
    actualizarImplantacionMutation.reset()
    resetearPaneles()
    maxStepRef.current = 0
    setMaxStep(0)
    api?.scrollTo(0)
  }

  const consultarOtra = actualizarOtra

  function empezarDeNuevo() {
    if (accion === 'crear') {
      crearOtra()
    } else {
      actualizarOtra()
    }
  }

  // ◽ RESUMEN -- EL CONTENIDO: una seccion por paso del flujo, en el mismo orden que el
  // stepper. Cada una aparece como "guardada" cuando el backend ya la tiene, o como "sin
  // enviar" cuando hay algo escrito que todavia no salio.
  const seccionesResumen: SeccionResumen[] = []
  function agregarSeccion(
    titulo: string,
    filas: FilaResumen[],
    pendiente = false,
    voBo?: VeredictoVoBo,
  ) {
    seccionesResumen.push({ titulo, filas, pendiente, voBo })
  }

  // 🚦 El veredicto que pinta la seccion. Firmada = dado. Sin firmar hay dos casos que
  // la base NO distingue (ver VeredictoVoBo): si el usuario acaba de negar, es anulado;
  // si no, nadie lo miro todavia.
  function veredictoDe(firmada: boolean): VeredictoVoBo {
    if (firmada) return 'dado'
    return ultimoVoBo === 'negado' ? 'anulado' : 'pendiente'
  }

  const ETIQUETA_VEREDICTO: Record<VeredictoVoBo, string> = {
    dado: 'Completo',
    anulado: 'Anulado',
    pendiente: 'Pendiente',
  }

  if (accion === 'crear' || accion === 'actualizar') {
    // Las filas de la solicitud salen SIEMPRE de camposAVistaPrevia(), que es quien
    // resuelve cada id de catalogo a su texto ("Produccion", no "3"). Antes esta seccion
    // listaba solo Proyecto y Version: el resumen se veia casi vacio aunque el formulario
    // estuviera completo, porque estado, sistema, los tres responsables, el ambiente, las
    // fechas y la descripcion no aparecian en ninguna parte.
    //
    // Un catalogo todavia sin elegir resuelve a '' y se muestra como '—', asi que la
    // seccion crece sola a medida que se llena el formulario en vez de aparecer de golpe.
    const vistaResumen = camposAVistaPrevia(campos)
    const o = (valor: string | null): string =>
      valor === null || valor.trim() === '' ? '—' : valor
    // La descripcion se RESUME aca: en el resumen se pintan los 10 primeros caracteres y
    // nada mas. Lo que se guarda y lo que viaja al backend sigue siendo el texto completo
    // (el campo es el del formulario, esto solo recorta la fila del resumen), asi que el
    // recorte no se puede hacer en camposAVistaPrevia(), que tambien alimenta el detalle.
    const recorte = (valor: string | null, limite: number): string => {
      const texto = o(valor)
      return texto === '—' ? texto : texto.slice(0, limite)
    }
    // Cualquier campo de la solicitud con algo escrito alcanza para mostrar la seccion:
    // se mira el formulario crudo y no la vista, porque un catalogo elegido ya cuenta
    // aunque su texto todavia no haya llegado del backend.
    const algoEscritoEnSolicitud = Object.values(campos).some(
      (valor) => valor.trim() !== '',
    )

    function filasSolicitud(): FilaResumen[] {
      return [
        { etiqueta: 'Proyecto', valor: o(vistaResumen.proyecto) },
        { etiqueta: 'Versión', valor: o(vistaResumen.version) },
        { etiqueta: 'Estado', valor: o(vistaResumen.estado) },
        { etiqueta: 'Sistema', valor: o(vistaResumen.sistema) },
        { etiqueta: 'Ambiente', valor: o(vistaResumen.ambiente) },
        { etiqueta: 'Resp. proyecto', valor: o(vistaResumen.responsableProyecto) },
        { etiqueta: 'Resp. desarrollo', valor: o(vistaResumen.responsableDesarrollo) },
        {
          etiqueta: 'Resp. implantación',
          valor: o(vistaResumen.responsableImplantacion),
        },
        { etiqueta: 'Fecha planteada', valor: o(vistaResumen.fechaPlanteada) },
        { etiqueta: 'Fecha real', valor: o(vistaResumen.fechaReal) },
        { etiqueta: 'Descripción', valor: recorte(vistaResumen.descripcion, 10) },
      ]
    }

    const creada = crearImplantacionMutation.data?.implantacion
    if (creada !== undefined) {
      // Ya guardada: el id lo pone el backend, el resto se sigue leyendo del formulario
      // para que editar despues del alta se refleje en el acto.
      agregarSeccion('Solicitud', [
        { etiqueta: 'Id', valor: `#${creada.idImplantacion}` },
        ...filasSolicitud(),
      ])
    } else if (solicitudIdActual !== null) {
      agregarSeccion('Solicitud', [
        { etiqueta: 'Id', valor: `#${solicitudIdActual}` },
        ...filasSolicitud(),
      ])
    } else if (algoEscritoEnSolicitud) {
      // Sin id todavia: la seccion va marcada como pendiente (nada de esto salio al
      // backend). Aparece recien cuando hay ALGO escrito, para que el resumen no arranque
      // con once guiones.
      agregarSeccion('Solicitud', filasSolicitud(), true)
    }

    // ◽ RESUMEN -- UNA SECCION POR PASO GUARDABLE, cada una con su propio estado.
    //
    // ⭐ ESTE ES EL AVISO EN AMBAR: `pendiente` sale de estadoDePaso(paso).pendiente, o
    //    sea "hay algo escrito en este paso que todavia NO salio al backend". Antes era un
    //    unico `!enviado` para las tres secciones -- con el envio agregado eso alcanzaba,
    //    porque o salia todo junto o no salia nada. Ahora cada paso se guarda por separado,
    //    asi que cada seccion tiene que mirar SU propio guardado: si se guardo el checklist
    //    y despues se escribio una prueba, la de pruebas queda en ambar y la de checklist no.
    const estChecklist = estadoDePaso('checklist')
    const estPruebas = estadoDePaso('pruebas')
    const estDocumento = estadoDePaso('documentacion')
    const estAviso = estadoDePaso('aviso-versiones')

    if (estChecklist.hayAlgo || estChecklist.guardado) {
      agregarSeccion(
        'Checklist',
        [
          { etiqueta: 'Filas', valor: String(checklist.length) },
          {
            etiqueta: 'Vo.Bo.',
            valor: ETIQUETA_VEREDICTO[veredictoDe(voBo?.checklist === true)],
          },
        ],
        estChecklist.pendiente,
        veredictoDe(voBo?.checklist === true),
      )
    }
    if (estPruebas.hayAlgo || estPruebas.guardado) {
      agregarSeccion(
        'Pruebas',
        [
          { etiqueta: 'Filas', valor: String(pruebas.length) },
          {
            etiqueta: 'Vo.Bo.',
            valor: ETIQUETA_VEREDICTO[veredictoDe(voBo?.pruebas === true)],
          },
        ],
        estPruebas.pendiente,
        veredictoDe(voBo?.pruebas === true),
      )
    }
    // Documentacion y aviso de versiones son DOS pasos distintos, con dos endpoints y dos
    // botones: van en dos secciones, o una sola se pondria en ambar por culpa de la otra.
    if (estDocumento.hayAlgo || estDocumento.guardado) {
      agregarSeccion(
        'Documentación',
        [
          {
            etiqueta: 'Documento',
            valor: documento.completo ? 'Marcado' : 'Sin marcar',
          },
          {
            etiqueta: 'Comentario',
            valor: recorte(documento.comentario, 10),
          },
          {
            etiqueta: 'Vo.Bo.',
            valor: ETIQUETA_VEREDICTO[veredictoDe(voBo?.documentacion === true)],
          },
        ],
        estDocumento.pendiente,
        veredictoDe(voBo?.documentacion === true),
      )
    }
    if (estAviso.hayAlgo || estAviso.guardado) {
      agregarSeccion(
        'Aviso de versiones',
        [{ etiqueta: 'Reporte', valor: recorte(aviso.reporte, 10) }],
        estAviso.pendiente,
      )
    }
    if (voBo !== null) {
      const listos = [voBo.checklist, voBo.pruebas, voBo.documentacion].filter(
        Boolean,
      ).length
      agregarSeccion('Vo.Bo.', [
        { etiqueta: 'Verificado', valor: `${listos} de 3` },
      ])
    }
  }

  // ◽ RESUMEN -- LA ANIMACION (opcional: el resumen funciona sin esto).
  //
  // HOY ESTA APAGADA: el Card del formulario ya NO lleva ref={cardRef}, y todo el efecto
  // esta gateado por cardRef.current. Para prenderla, poner el ref de vuelta -- una linea.
  const cardRef = useRef<HTMLDivElement>(null)
  const resumenRef = useRef<HTMLDivElement>(null)
  const seccionesAnteriorRef = useRef(0)
  const montadoRef = useRef(false)
  const [transformacion, setTransformacion] = useState<{
    desde: DOMRect
    hasta: DOMRect
  } | null>(null)

  // Dos rects son "el mismo" si no se mueven ni un pixel: animar de un rect a si mismo no
  // dispara ninguna transicion, asi que el fantasma se montaria y no se desmontaria nunca.
  function mismoRect(a: DOMRect, b: DOMRect): boolean {
    return (
      Math.abs(a.top - b.top) < 1 &&
      Math.abs(a.left - b.left) < 1 &&
      Math.abs(a.width - b.width) < 1 &&
      Math.abs(a.height - b.height) < 1
    )
  }

  const cantidadSecciones = seccionesResumen.length
  useEffect(() => {
    if (!montadoRef.current) {
      montadoRef.current = true
      seccionesAnteriorRef.current = cantidadSecciones
      return
    }
    if (
      cantidadSecciones > seccionesAnteriorRef.current &&
      cardRef.current !== null
    ) {
      const desde = cardRef.current.getBoundingClientRect()
      if (desde.width === 0 || desde.height === 0) {
        seccionesAnteriorRef.current = cantidadSecciones
        return
      }
      const cuadro = requestAnimationFrame(() => {
        const contenido = resumenRef.current?.querySelector(
          '[data-slot="card-content"]',
        )
        const filaNueva = contenido?.lastElementChild
        if (filaNueva != null) {
          const hasta = filaNueva.getBoundingClientRect()
          if (hasta.width > 0 && hasta.height > 0 && !mismoRect(desde, hasta)) {
            setTransformacion({ desde, hasta })
          }
        }
      })
      seccionesAnteriorRef.current = cantidadSecciones
      return () => cancelAnimationFrame(cuadro)
    }
    seccionesAnteriorRef.current = cantidadSecciones
  }, [cantidadSecciones])

  function limpiarTransformacion() {
    setTransformacion(null)
  }

  return {
    // Estado global
    accion,
    elegirAccion,
    empezarDeNuevo,

    // 📌 PASOS DINAMICOS
    conPaneles,
    llevaPaneles,
    pasos,
    ultimoPaso,
    pasoDe,
    trasPaso,

    // Carrusel
    api,
    setApi,
    current,
    maxStep,
    irAPaso,
    anterior,

    // ◽ RESUMEN
    esEscritorio,
    resumenPanelRef,
    resumenColapsado,
    setResumenColapsado,
    alternarResumen,
    cardRef,
    resumenRef,
    seccionesResumen,
    transformacion,
    limpiarTransformacion,

    // Formulario
    form,
    campos,
    camposAVistaPrevia,
    catalogoCompleto,
    responsablesCompletos,
    datosProyectoCompletos,
    componentesCompletos,
    formularioCompleto,

    // Catalogos
    estadosQuery,
    sistemasQuery,
    responsablesQuery,
    ambientesQuery,
    etapasQuery,
    tiposPruebaQuery,
    catalogosListos,

    // Lista y filtros
    solicitudesQuery,
    filtroEstadoId,
    setFiltroEstadoId,
    filtroSistemaId,
    setFiltroSistemaId,
    filtroAmbienteId,
    setFiltroAmbienteId,

    // Componentes
    componentesNuevos,
    agregarComponenteNuevo: accionesNuevos.agregar,
    cambiarComponenteNuevo: accionesNuevos.cambiar,
    quitarComponenteNuevo: accionesNuevos.quitar,
    componentesEditables,
    agregarComponenteEditable: accionesEditables.agregar,
    cambiarComponenteEditable: accionesEditables.cambiar,
    quitarComponenteEditable: accionesEditables.quitar,

    // Crear
    crearImplantacionMutation,
    crearSolicitudConComponentes,
    crearOtra,

    // 🔳 Clonar
    clonarAbierto,
    setClonarAbierto,
    clonarMutation,
    clonarDesde,

    // Elegir / cargar
    listaIdInput,
    setListaIdInput,
    cambiarListaIdInput,
    buscarPorIdInput,
    elegirSolicitud,
    buscarSolicitudMutation,
    actualizarCargaMutation,
    consultarMutation,
    solicitudIdActual,
    baseline,
    cadenaLista,

    // Actualizar
    hayAlgoQueGuardar,
    guardarCambios,
    guardadoConfirmado,
    actualizarImplantacionMutation,
    actualizarOtra,
    consultarOtra,

    // Paneles de verificacion
    checklist,
    checklistAcciones,
    pruebas,
    pruebasAcciones,
    documento,
    setDocumento,
    aviso,
    setAviso,
    plantillasChecklist,

    // Vo.Bo.
    voBo,
    voBoId,
    // 🚦 ¿Estan las tres banderas? Es la puerta al paso de implantacion.
    voBoListo,
    // 🚦 Las dos acciones del visto bueno y el estado de cada uno de los tres.
    darVistoBueno,
    negarVistoBueno,
    estadoVistoBueno,
    ultimoVoBo,
    // 🚦 Paso de implantacion
    resultados,
    resultadosQuery,
    resultadoEstadoId,
    setResultadoEstadoId,
    resultadoComentario,
    setResultadoComentario,
    resultadoListoParaGuardar,
    registrarResultado,
    registrarResultadoMutation,
    setVoBoId,
    actualizarVoBo,
    voBoMutation,
    voBoLoading: voBoQuery.isLoading,

    // ⭐ Envio de la verificacion
    // ⭐ EL GUARDADO POR PASO (reemplaza al envio agregado cadenaMutation/enviarCadena).
    guardarPaso,
    estadoDePaso,
    ultimoGuardado,
    guardandoAlgo,
    hayPasosSinGuardar,
    continuarCadena,
  }
}

// El tipo de todo lo que devuelve el hook. Los Campo* lo usan para no repetir firmas:
// SolImplantacionFormApi['form'], SolImplantacionFormApi['estadoDePaso'].
export type SolImplantacionFormApi = ReturnType<typeof useSolImplantacionForm>
