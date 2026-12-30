import { useEffect, useRef, type ReactNode } from 'react'
import { enviarCorreo, estadoDe } from '@/api/notificaciones'
import { traza } from '@/lib/traza'
import {
  type Accion,
  CampoAvisoVersiones,
  BotonGuardarPaso,
  CampoCatalogo,
  CampoResponsables,
  CampoRegistroSol,
  CampoDatosProyecto,
  CampoSelect,
  CampoVistaDetalle,
  CampoRegistroChecklist,
  DetalleImplantacion,
  CampoDocumentacion,
  CampoImplantacion,
  type PasoCadena,
  PasosNavegacion,
  CampoRegistroPruebas,
  ResumenImplantacionCadena,
  CampoVistoBueno,
  CampoVoBo,
  CampoCorreoAviso,
  contextoDelPaso,
  type ContextoSolicitud,
  type DatosPasos,
  PASOS_CON_CORREO,
  pedidoDeCorreo,
  plantillaCorreo,
  PLANTILLA_POR_DEFECTO,
  tiposPruebaRepetidos,
  useSolImplantacionForm,
  vistaDesdeDto,
} from '@/components/Sol-Implantacion-Form'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import {
  CheckCircle2Icon,
  RotateCcwIcon,
  TriangleAlertIcon,
} from 'lucide-react'

// Pie de cada paso: seguir al siguiente, o salir cuando no hay siguiente.
function PieNivel({
  hayPasoSiguiente,
  textoSinSiguiente,
  etiquetaSalir,
  onSiguiente,
  onSalir,
  children,
  // 🚦 Un paso puede tener siguiente y aun asi no dejar pasar todavia (la puerta del
  // Vo.Bo.). El motivo se dibuja al lado del boton: un boton apagado sin explicacion es
  // lo que hacia parecer rota la pantalla.
  siguienteDeshabilitado = false,
  motivoSiguiente,
}: {
  hayPasoSiguiente: boolean
  textoSinSiguiente?: string
  etiquetaSalir: string
  onSiguiente: () => void
  onSalir: () => void
  children?: ReactNode
  siguienteDeshabilitado?: boolean
  motivoSiguiente?: string
}) {
  return (
    <>
      {!hayPasoSiguiente && textoSinSiguiente !== undefined && (
        <p className="text-sm text-muted-foreground">{textoSinSiguiente}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {children}
        {hayPasoSiguiente ? (
          <>
            <Button
              onClick={onSiguiente}
              disabled={siguienteDeshabilitado}
              className="w-fit"
            >
              Siguiente
            </Button>
            {siguienteDeshabilitado && motivoSiguiente !== undefined && (
              <span className="self-center rounded border border-alerta bg-alerta/10 px-2 py-0.5 text-xs text-alerta-texto">
                {motivoSiguiente}
              </span>
            )}
          </>
        ) : (
          <Button variant="outline" onClick={onSalir} className="w-fit">
            {etiquetaSalir}
          </Button>
        )}
      </div>
    </>
  )
}

// SIEMPRE inyectado y SIEMPRE por props: esta pantalla se monta dentro de otra (las hojas
// de DrillMenu2 en menuSolicitudes.tsx), nunca como componente de una ruta propia.
//
// Antes aceptaba ademas "?accion=" y "?ambiente=" de la URL, con un useSearch({strict:
// false}) que devolvia {} cuando el componente no colgaba de esa ruta. Esa via se
// elimino: la ruta /formulario-implantacion ahora redirige al menu. Dos consecuencias
// que conviene tener presentes antes de "simplificar" esto de vuelta:
//
//   - sin accion no hay flujo. pasosDe(null, ...) devuelve [], asi que montar este
//     componente sin pasarle accion deja la pantalla en blanco, sin error que lo explique;
//   - el estado ya no sobrevive al refresh ni se puede compartir por link, porque no esta
//     en ningun lado de la URL. Es el precio de sacarla, no un olvido.
export function FormularioImplantaciones({
  accion: accionProp,
  ambiente: ambienteProp,
}: {
  accion?: Accion
  ambiente?: string
  // Inyectado debajo de un menu: la pantalla que lo contiene ya tiene titulo y forma de
  // volver, asi que el encabezado propio sobra y se ve duplicado.
} = {}) {
  // 🔎 TRAZA TEMPORAL: ¿llega a montarse este componente y se queda, o se monta y se
  // desmonta en el acto? El cleanup es la mitad que importa.
  useEffect(() => {
    traza("FormularioImplantaciones MONTADO", {
      accionProp: accionProp ?? null,
      ambienteProp: ambienteProp ?? null,
    })
    return () => traza("FormularioImplantaciones DESMONTADO")
  }, [accionProp, ambienteProp])

  const wizard = useSolImplantacionForm({
    accion: accionProp,
    ambiente: ambienteProp,
  })
  const {
    accion,
    empezarDeNuevo,
    setApi,
    current,
    maxStep,
    irAPaso,
    anterior,
    // 📌 PASOS DINAMICOS: el flujo manda. La pagina monta UN slide por paso y nunca
    // escribe un numero de paso: pregunta por su id con pasoDe()/trasPaso().
    llevaPaneles,
    pasos,
    pasoDe,
    trasPaso,
    form,
    campos,
    camposAVistaPrevia,
    catalogoCompleto,
    responsablesCompletos,
    datosProyectoCompletos,
    formularioCompleto,
    estadosQuery,
    sistemasQuery,
    responsablesQuery,
    ambientesQuery,
    etapasQuery,
    tiposPruebaQuery,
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
    voBoListo,
    darVistoBueno,
    negarVistoBueno,
    estadoVistoBueno,
    ultimoVoBo,
    voBoMutation,
    resultados,
    resultadosQuery,
    resultadoEstadoId,
    setResultadoEstadoId,
    resultadoComentario,
    setResultadoComentario,
    resultadoListoParaGuardar,
    registrarResultado,
    registrarResultadoMutation,
    guardarPaso,
    estadoDePaso,
    guardandoAlgo,
    hayPasosSinGuardar,
    ultimoGuardado,
    continuarCadena,
    seccionesResumen,
    listaIdInput,
    setListaIdInput,
    cambiarListaIdInput,
    buscarPorIdInput,
    elegirSolicitud,
    buscarSolicitudMutation,
    baseline,
    componentesEditables,
    agregarComponenteEditable,
    cambiarComponenteEditable,
    quitarComponenteEditable,
    hayAlgoQueGuardar,
    actualizarImplantacionMutation,
    guardarCambios,
    guardadoConfirmado,
    actualizarOtra,
    consultarOtra,
    cadenaLista,
    solicitudIdActual,
    // 🔎 TRAZA TEMPORAL
    catalogosListos,
  } = wizard

  // 📧 CORREOS DE AVISO: PASOS_CON_CORREO sale de plantillasCorreo.ts -- cambiar ESA lista
  // mueve el correo de paso sin tocar nada de aca.
  function esNotificable(paso: PasoCadena): boolean {
    return PASOS_CON_CORREO.includes(paso)
  }

  const soloLectura = accion === 'consultar'
  // 🚦 ¿Hay alguna firma puesta? Negar las baja TODAS, asi que de esto depende si el
  // boton avisa "(anula los tres)" o no.
  const hayAlgunVoBo =
    voBo !== null && (voBo.checklist || voBo.pruebas || voBo.documentacion)
  const salir = accion === 'consultar' ? consultarOtra : actualizarOtra
  const etiquetaSalir =
    accion === 'consultar'
      ? 'Consultar otra solicitud'
      : 'Actualizar otra solicitud'

  // 📧 CORREOS DE AVISO -- MAPEO 1, la solicitud. camposAVistaPrevia() ya resuelve los ids
  // de catalogo a su texto, que es justo lo que un correo tiene que decir ("Producción",
  // no "4").
  const vistaCorreo = camposAVistaPrevia(campos)
  const contextoSolicitud: ContextoSolicitud = {
    // En "crear", hasta que el alta no vuelve del backend no hay numero que citar.
    solicitudId:
      solicitudIdActual ??
      crearImplantacionMutation.data?.implantacion.idImplantacion ??
      null,
    proyecto: vistaCorreo.proyecto,
    version: vistaCorreo.version,
    sistema: vistaCorreo.sistema,
    ambiente: vistaCorreo.ambiente,
    estado: vistaCorreo.estado,
    descripcion: vistaCorreo.descripcion ?? '',
    fechaPlanteada: vistaCorreo.fechaPlanteada,
    fechaReal: vistaCorreo.fechaReal ?? '',
    responsableProyecto: vistaCorreo.responsableProyecto,
    responsableDesarrollo: vistaCorreo.responsableDesarrollo,
    responsableImplantacion: vistaCorreo.responsableImplantacion,
  }

  // 🚦 El estado de cada una de las tres firmas. Se resuelve una vez por render y no
  // dentro de cada case, porque el panel de documentacion necesita saber el de pruebas.
  const vbChecklist = estadoVistoBueno('checklist')
  const vbPruebas = estadoVistoBueno('pruebas')
  const vbDocumentacion = estadoVistoBueno('documentacion')

  // 🚦 Cuantas de las tres banderas del Vo.Bo. estan: solo para el texto del aviso. La
  // decision de dejar pasar es voBoListo, que sale del hook.
  const voBoListos =
    voBo === null
      ? 0
      : [voBo.checklist, voBo.pruebas, voBo.documentacion].filter(Boolean).length

  // 📧 CORREOS DE AVISO -- MAPEO 2, lo que cada paso tiene para contar. contextoDelPaso()
  // elige que mirar segun el paso; aca solo se junta TODO lo que podria necesitar. Los dos
  // buscadores son solo para las pruebas, donde los catalogos viajan como id plano: en el
  // checklist la fila ya trae el objeto y el nombre se lee directo.
  const datosPasos: DatosPasos = {
    componentes: accion === 'crear' ? componentesNuevos : componentesEditables,
    checklist,
    pruebas,
    documento,
    aviso,
    voBo,
    nombreEstado: (id) =>
      estadosQuery.data?.find((e) => e.idEstado === id)?.estado ?? '',
    nombreTipoPrueba: (id) =>
      tiposPruebaQuery.data?.find((t) => t.id === id)?.nombre ?? '',
  }

  // 📧 CORREOS DE AVISO -- QUE correo se prepara en QUE paso:
  //   - actualizar: el del propio paso, antes de pasar al siguiente. La solicitud ya
  //     existe y cada panel que se toca es algo que avisar en el momento.
  //   - crear: NINGUNO hasta el final. Durante el alta todavia no hay numero de solicitud
  //     ni paneles cargados, asi que los correos que correspondan se preparan juntos en el
  //     ULTIMO paso del flujo (pruebas fuera de produccion, aviso-versiones en
  //     produccion -- era el Vo.Bo. antes de que el cierre creciera).
  //   - consultar: ninguno, es de solo lectura.
  function correosDelPaso(paso: PasoCadena): PasoCadena[] {
    if (soloLectura || accion === null) return []
    if (accion === 'crear') {
      return paso === pasos[pasos.length - 1] ? pasos.filter(esNotificable) : []
    }
    return esNotificable(paso) ? [paso] : []
  }

  // 📧 ENVIO AUTOMATICO -- la meta del modulo: el aviso sale SOLO, sin que nadie abra el
  // panel ni escriba un destinatario.
  //
  // El disparador es ultimoGuardado: el unico momento en que un paso quedo guardado en el
  // backend. Antes de eso no hay nada que contar. Enganchado al montaje o al render se
  // mandarian varios correos al entrar al wizard, porque el carrusel monta TODOS los pasos
  // a la vez.
  //
  // Se manda uno por paso notificable, con la plantilla por defecto y el "para" VACIO: los
  // destinatarios los decide el backend (su lista configurada y, si no hay ninguna, el
  // propio remitente). La pantalla no elige a quien le llega.
  const autoEnviadoRef = useRef<number | null>(null)
  useEffect(() => {
    if (soloLectura) return
    if (ultimoGuardado === null) return
    // La marca de tiempo es lo que distingue un guardado del siguiente: con ella, un
    // re-render no reenvia el aviso, y guardar DOS veces el mismo paso avisa dos veces.
    if (autoEnviadoRef.current === ultimoGuardado.marca) return
    autoEnviadoRef.current = ultimoGuardado.marca

    // ⭐ UN PASO, UN AVISO. Antes esto salia una sola vez, al terminar el envio
    // agregado, y mandaba un correo por cada paso notificable de una. Ahora que cada paso
    // se guarda solo, se avisa SOLO del que se acaba de guardar: es el unico que cambio.
    const paso = ultimoGuardado.paso
    if (!esNotificable(paso)) return

    void (async () => {
      const contextoPaso = contextoDelPaso(paso, datosPasos)
      const borrador = plantillaCorreo(
        PLANTILLA_POR_DEFECTO,
        contextoSolicitud,
        contextoPaso,
      )
      let detalle: string
      try {
        const { resultado } = await enviarCorreo(
          // para vacio a proposito: los destinatarios los decide el backend.
          pedidoDeCorreo(contextoSolicitud, contextoPaso, PLANTILLA_POR_DEFECTO, {
            ...borrador,
            para: '',
          }),
        )
        detalle =
          estadoDe(resultado) +
          (resultado.destinatarios.length > 0
            ? ` -> ${resultado.destinatarios.join(', ')}`
            : '')
      } catch (error) {
        detalle = `falló (${(error as Error).message})`
      }
      toast.add({
        type: 'info',
        title: `Aviso automático: ${contextoPaso.titulo}`,
        description: detalle,
      })
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ultimoGuardado])

  // 📧 EL CORREO DEL VISTO BUENO ES UNA PANTOMIMA, y vive ENTERA aca: el mismo
  // CampoCorreoAviso del resto de los avisos, con `pantomima`, que arma el borrador completo
  // pero no llama al endpoint. El backend no manda nada en el visto bueno -- la llamada a
  // NotificacionImplantacionService se saco de ImplantacionVoBoServiceImpl justamente porque
  // terminaba en un Transport.send de verdad.
  //
  // Se dibuja despues de firmar o de negar, en el panel donde se hizo. En la negacion es
  // "la opcion" que pediste; en la firma, el aviso de que quedo el Vo.Bo. positivo.
  function bloqueCorreoVistoBueno(): ReactNode {
    if (ultimoVoBo === null) return null
    const dado = ultimoVoBo === 'dado'
    return (
      <div className="space-y-3 border-t pt-3">
        <CampoCorreoAviso
          solicitud={contextoSolicitud}
          contextoPaso={{
            paso: 'vobo',
            titulo: dado ? 'Visto bueno otorgado' : 'Visto bueno negado',
            resumen: dado
              ? 'Se dio el visto bueno de un panel de la verificación.'
              : 'Se negó el visto bueno: los tres quedaron anulados y los paneles volvieron a quedar editables.',
            detalles: [
              `Checklist: ${voBo?.checklist === true ? 'con visto bueno' : 'pendiente'}`,
              `Pruebas: ${voBo?.pruebas === true ? 'con visto bueno' : 'pendiente'}`,
              `Documentación: ${voBo?.documentacion === true ? 'con visto bueno' : 'pendiente'}`,
            ],
            pendientes: dado
              ? []
              : ['Revisar lo observado y volver a pedir el visto bueno del checklist.'],
          }}
          idPrefix="correo-vobo"
          pantomima
        />
      </div>
    )
  }

  function bloqueCorreos(paso: PasoCadena): ReactNode {
    const correos = correosDelPaso(paso)
    if (correos.length === 0) return null
    return (
      <div className="space-y-3 border-t pt-3">
        {correos.length > 1 && (
          <p className="text-xs text-muted-foreground">
            Avisos de la solicitud. Se preparan recién acá porque hasta ahora no
            había nada que contar.
          </p>
        )}
        {correos.map((correo) => (
          <CampoCorreoAviso
            key={correo}
            solicitud={contextoSolicitud}
            contextoPaso={contextoDelPaso(correo, datosPasos)}
            idPrefix={`correo-${correo}`}
          />
        ))}
      </div>
    )
  }

  // ⭐ Mientras vuela el guardado de un paso, la navegacion entera queda bloqueada
  // (guardandoAlgo). Dura lo que dura ESE paso, no el envio de los cuatro juntos.
  const pasosNavegacion = (
    <PasosNavegacion
      accion={accion}
      conPaneles={llevaPaneles}
      current={current}
      maxStep={maxStep}
      onIrAPaso={irAPaso}
      pasoEnCurso={guardandoAlgo ? current : null}
      bloqueadoGlobalmente={guardandoAlgo}
    />
  )

  // Los filtros de la lista, que se usan igual en la lista y en el selector de clonado.
  const filtros = {
    filtroEstadoId,
    onCambiarFiltroEstadoId: setFiltroEstadoId,
    filtroSistemaId,
    onCambiarFiltroSistemaId: setFiltroSistemaId,
    filtroAmbienteId,
    onCambiarFiltroAmbienteId: setFiltroAmbienteId,
    estadosQuery,
    sistemasQuery,
    ambientesQuery,
    cargando: solicitudesQuery.isLoading,
    error: solicitudesQuery.error as Error | null,
    hayResultados: (solicitudesQuery.data?.length ?? 0) > 0,
  }

  // ¿Ya hay algo cargado para mostrar en los pasos de verificacion? En "crear" alcanza con
  // que la solicitud exista; en los otros dos, que la carga haya terminado.
  const listoParaVerificar =
    accion === 'crear' ? crearImplantacionMutation.isSuccess : cadenaLista

  // IMPL_PRUEBAS tiene UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA). Con un tipo repetido el
  // envio entra en conflicto a mitad de camino (es un POST por fila), asi que se bloquea
  // antes: el editor de pruebas ya muestra cual esta duplicado.
  const hayTiposRepetidos = tiposPruebaRepetidos(pruebas).length > 0

  // 📌 PASOS DINAMICOS -- NUCLEO DE LA PAGINA: un paso, un bloque. Como los slides se
  // generan recorriendo "pasos", es IMPOSIBLE que el carrusel y el stepper se
  // desincronicen: si un paso no esta en la lista, no existe ni su slide ni su numero.
  function contenidoPaso(paso: PasoCadena): ReactNode {
    switch (paso) {
      case 'elegir-solicitud':
        return (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Elegí la solicitud que querés{' '}
              {soloLectura ? 'consultar' : 'actualizar'}. Se carga con su
              checklist, sus pruebas, su documentación y su Vo.Bo.
            </p>
            {/* filtros: OBLIGATORIO aca. Al entrar por el menu, elegirAccion() deja puesto
                el filtro de ambiente, y el select de la lista lo aplica. Sin esta UI el
                filtro quedaba invisible: si ninguna solicitud era de ese ambiente, la
                lista se veia vacia y no habia manera de enterarse ni de limpiarlo. */}
            <CampoSelect
              idPrefix="sol-elegir"
              valor={listaIdInput}
              onCambiarValor={cambiarListaIdInput}
              onBuscar={buscarPorIdInput}
              buscando={buscarSolicitudMutation.isPending}
              hayError={buscarSolicitudMutation.isError}
              resultado={buscarSolicitudMutation.data}
              filtros={filtros}
            />
            <CampoVistaDetalle
              modo="seleccionar"
              implantaciones={solicitudesQuery.data ?? []}
              cargando={solicitudesQuery.isLoading}
              onSeleccionar={elegirSolicitud}
            />
            {/* UN solo Alert: en produccion cargar para actualizar y cargar para
                consultar son la MISMA mutacion (un GET con componentes), asi que dos
                bloques mostraban el mismo error dos veces. */}
            {buscarSolicitudMutation.isError && (
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertTitle>No se pudo cargar la solicitud</AlertTitle>
                <AlertDescription>
                  {(buscarSolicitudMutation.error as Error).message}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )

      case 'registro':
        if (accion === 'crear') {
          return (
            <div className="space-y-4">
              {/* 🔳 CLONAR -- LA PANTALLA: todo el ternario de abajo (boton + selector). */}
              {clonarAbierto ? (
                <div className="space-y-3 rounded-lg border border-dashed border-input p-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-medium">
                      Elegí la solicitud a clonar
                    </h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setClonarAbierto(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                  <CampoSelect
                    idPrefix="sol-clonar"
                    valor={listaIdInput}
                    onCambiarValor={setListaIdInput}
                    onBuscar={buscarPorIdInput}
                    buscando={clonarMutation.isPending}
                    hayError={clonarMutation.isError}
                    filtros={filtros}
                  />
                  <CampoVistaDetalle
                    modo="seleccionar"
                    implantaciones={solicitudesQuery.data ?? []}
                    cargando={solicitudesQuery.isLoading}
                    onSeleccionar={clonarDesde}
                  />
                </div>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setClonarAbierto(true)}
                  className="w-fit"
                >
                  Crear a partir de una solicitud existente
                </Button>
              )}

              <CampoRegistroSol
                form={form}
                idPrefix="sol-crear"
                estadosQuery={estadosQuery}
                sistemasQuery={sistemasQuery}
                responsablesQuery={responsablesQuery}
                ambientesQuery={ambientesQuery}
                /* 🙈 En el alta estos dos NO SE DIBUJAN: el estado nace en
                   ID_ESTADO_INICIAL y el ambiente lo fijo la hoja del menu, asi que no hay
                   nada que elegir aca. El usuario igual ve cuales son y con que valor
                   quedaron, en el resumen lateral y en la confirmacion de creacion
                   (DetalleImplantacion), que es donde ya se mostraban.

                   Si alguno llega VACIO si se dibuja, para que haya con que completarlo:
                   catalogoCompleto exige los tres y el wizard no avanzaria. */
                estadoOculto
                ambienteOculto
                componentes={componentesNuevos}
                onAgregarComponente={agregarComponenteNuevo}
                onCambiarComponente={cambiarComponenteNuevo}
                onQuitarComponente={quitarComponenteNuevo}
                catalogoCompleto={catalogoCompleto}
                responsablesCompletos={responsablesCompletos}
                datosProyectoCompletos={datosProyectoCompletos}
                etiquetaAccion="Siguiente"
                onAccion={() => continuarCadena(pasoDe('confirmar-creacion'))}
              />
            </div>
          )
        }

        if (soloLectura) {
          if (!cadenaLista) return null
          return (
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Datos de la solicitud</h3>
              <CampoCatalogo
                form={form}
                idPrefix="sol-ver"
                estadosQuery={estadosQuery}
                sistemasQuery={sistemasQuery}
                ambientesQuery={ambientesQuery}
                mostrarPlaceholder={false}
                disabled
              />
              <CampoResponsables
                form={form}
                idPrefix="sol-ver"
                responsablesQuery={responsablesQuery}
                mostrarPlaceholder={false}
                disabled
              />
              <CampoDatosProyecto
                form={form}
                idPrefix="sol-ver"
                mostrarEjemplos={false}
                disabled
              />
              <PieNivel
                hayPasoSiguiente={llevaPaneles}
                textoSinSiguiente="Este ambiente no lleva checklist, pruebas ni documentación."
                etiquetaSalir={etiquetaSalir}
                onSiguiente={() => continuarCadena(trasPaso('registro'))}
                onSalir={salir}
              />
            </div>
          )
        }

        if (baseline === null) {
          return (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Cargando solicitud…
            </div>
          )
        }
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Datos de la solicitud</h3>
            <CampoRegistroSol
              form={form}
              idPrefix="sol-editar"
              estadosQuery={estadosQuery}
              sistemasQuery={sistemasQuery}
              responsablesQuery={responsablesQuery}
              ambientesQuery={ambientesQuery}
              mostrarPlaceholder={false}
              mostrarEjemplos={false}
              componentes={componentesEditables}
              onAgregarComponente={agregarComponenteEditable}
              onCambiarComponente={cambiarComponenteEditable}
              onQuitarComponente={quitarComponenteEditable}
              catalogoCompleto={catalogoCompleto}
              responsablesCompletos={responsablesCompletos}
              datosProyectoCompletos={datosProyectoCompletos}
              etiquetaAccion="Guardar cambios"
              onAccion={guardarCambios}
              deshabilitarAccion={
                !hayAlgoQueGuardar || actualizarImplantacionMutation.isPending
              }
            />
            {!hayAlgoQueGuardar && (
              <p className="text-xs text-muted-foreground">
                No se detectó ningún cambio todavía -- modificá algún campo o
                alguna componente para poder guardar.
              </p>
            )}
            {guardadoConfirmado && !hayAlgoQueGuardar && (
              <Alert>
                <CheckCircle2Icon />
                <AlertTitle>Cambios guardados</AlertTitle>
              </Alert>
            )}
            {actualizarImplantacionMutation.isError && (
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertTitle>No se pudo guardar el cambio</AlertTitle>
                <AlertDescription>
                  {(actualizarImplantacionMutation.error as Error).message}
                </AlertDescription>
              </Alert>
            )}
            <PieNivel
              hayPasoSiguiente={llevaPaneles}
              textoSinSiguiente="Este ambiente no lleva checklist, pruebas ni documentación."
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso('registro'))}
              onSalir={salir}
            />
          </div>
        )

      case 'confirmar-creacion':
        if (!crearImplantacionMutation.isSuccess) {
          return (
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Revisá antes de finalizar</h3>
              {/* 🧩 Los componentes van ACA y no en el resumen lateral: esta es la
                  pantalla donde se revisa todo antes del unico POST, y hasta ahora era lo
                  unico que se creaba sin que el usuario lo viera confirmado. */}
              <DetalleImplantacion
                implantacion={camposAVistaPrevia(campos)}
                componentes={componentesNuevos}
              />
              {/* ⭐ Unico disparador del HTTP 1 (crear). */}
              <Button
                onClick={crearSolicitudConComponentes}
                disabled={
                  !formularioCompleto || crearImplantacionMutation.isPending
                }
                className="w-fit"
              >
                Finalizar y crear
              </Button>
              {crearImplantacionMutation.isError && (
                <Alert variant="destructive">
                  <TriangleAlertIcon />
                  <AlertTitle>No se pudo crear la solicitud</AlertTitle>
                  <AlertDescription>
                    {(crearImplantacionMutation.error as Error).message}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )
        }
        return (
          <div className="space-y-4">
            <Alert>
              <CheckCircle2Icon />
              <AlertTitle>
                Solicitud #
                {crearImplantacionMutation.data.implantacion.idImplantacion}{' '}
                creada
              </AlertTitle>
            </Alert>
            {/* vistaDesdeDto: el DTO trae estado/sistema/responsables como OBJETO, y un
                objeto en el JSX no se dibuja. */}
            <DetalleImplantacion
              implantacion={vistaDesdeDto(
                crearImplantacionMutation.data.implantacion,
              )}
            />
            {crearImplantacionMutation.data.componentes.length > 0 && (
              <Alert>
                <CheckCircle2Icon />
                <AlertTitle>
                  {crearImplantacionMutation.data.componentes.length} componente
                  {crearImplantacionMutation.data.componentes.length === 1
                    ? ''
                    : 'es'}{' '}
                  complementaria
                  {crearImplantacionMutation.data.componentes.length === 1
                    ? ''
                    : 's'}{' '}
                  creada
                  {crearImplantacionMutation.data.componentes.length === 1
                    ? ''
                    : 's'}
                </AlertTitle>
              </Alert>
            )}
            <div className="flex flex-wrap gap-2">
              {/* Sin condicion: el checklist esta en TODOS los ambientes (lo que solo
                  tiene produccion son documentacion y Vo.Bo.). Gatearlo con llevaPaneles
                  dejaba el flujo corto sin forma de seguir despues de crear. */}
              <Button
                variant="outline"
                onClick={() => continuarCadena(trasPaso('confirmar-creacion'))}
                className="w-fit"
              >
                Continuar con el checklist
              </Button>
              <Button variant="outline" onClick={crearOtra} className="w-fit">
                Crear otra solicitud
              </Button>
            </div>
          </div>
        )

      case 'checklist':
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Checklist</h3>
            <p className="text-xs text-muted-foreground">
              Cada fila es una actividad de IMPL_CHECKLIST: sección, actividad,
              descripción y conexión, con su estado y su responsable.
            </p>
            <CampoRegistroChecklist
              items={checklist}
              onAgregar={checklistAcciones.agregar}
              onCambiar={checklistAcciones.cambiar}
              onQuitar={checklistAcciones.quitar}
              etapasQuery={etapasQuery}
              estadosQuery={estadosQuery}
              responsablesQuery={responsablesQuery}
              disabled={soloLectura || vbChecklist.firmado}
              plantillas={
                soloLectura || vbChecklist.firmado ? undefined : plantillasChecklist
              }
            />
            {!soloLectura && !vbChecklist.firmado && (
              <BotonGuardarPaso
                estado={estadoDePaso('checklist')}
                onGuardar={() => guardarPaso('checklist')}
                etiqueta="Guardar checklist"
              />
            )}
            {/* 🚦 PRIMER ESLABON de la cascada: el checklist sale de los requerimientos, no
                depende de nadie, asi que su visto bueno siempre esta habilitado. */}
            {!soloLectura && (
              <CampoVistoBueno
                firmado={vbChecklist.firmado}
                habilitado={vbChecklist.habilitado}
                motivo={vbChecklist.motivo}
                anulaOtros={hayAlgunVoBo}
                guardando={voBoMutation.isPending}
                onDar={() => darVistoBueno('checklist')}
                onNegar={negarVistoBueno}
              />
            )}
            {bloqueCorreoVistoBueno()}
            {bloqueCorreos('checklist')}
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso('checklist'))}
              onSalir={salir}
            />
          </div>
        )

      case 'pruebas':
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Pruebas</h3>
            <CampoRegistroPruebas
              items={pruebas}
              onAgregar={pruebasAcciones.agregar}
              onCambiar={pruebasAcciones.cambiar}
              onQuitar={pruebasAcciones.quitar}
              estadosQuery={estadosQuery}
              tiposPruebaQuery={tiposPruebaQuery}
              disabled={soloLectura || vbPruebas.firmado}
            />
            {!soloLectura && !vbPruebas.firmado && (
              <BotonGuardarPaso
                estado={estadoDePaso('pruebas')}
                onGuardar={() => guardarPaso('pruebas')}
                etiqueta="Guardar pruebas"
                deshabilitado={hayTiposRepetidos}
              />
            )}
            {/* 🚦 SEGUNDO ESLABON: pruebas es el reporte de las pruebas del checklist, asi
                que se firma recien con el checklist firmado. */}
            {!soloLectura && (
              <CampoVistoBueno
                firmado={vbPruebas.firmado}
                habilitado={vbPruebas.habilitado}
                motivo={vbPruebas.motivo}
                anulaOtros={hayAlgunVoBo}
                guardando={voBoMutation.isPending}
                onDar={() => darVistoBueno('pruebas')}
                onNegar={negarVistoBueno}
              />
            )}
            {bloqueCorreoVistoBueno()}
            {bloqueCorreos('pruebas')}
            <PieNivel
              hayPasoSiguiente={llevaPaneles}
              textoSinSiguiente="Este ambiente no lleva documentación ni Vo.Bo.: con las pruebas se cierra la verificación."
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso('pruebas'))}
              onSalir={salir}
            />
          </div>
        )

      case 'documentacion':
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Documentación</h3>
            <CampoDocumentacion
              idPrefix="sol-doc"
              valor={documento}
              onCambiar={setDocumento}
              /* La importación cuelga de SOL_N_IMPLANTACION, así que necesita el id ya
                 resuelto. Se reusa el de contextoSolicitud, que en "crear" espera a que el
                 alta vuelva del backend antes de tener número. */
              idImplantacion={contextoSolicitud.solicitudId}
              disabled={soloLectura || vbDocumentacion.firmado}
            />
            {/* El aviso de versiones ya NO se edita aca: tiene su propio paso al final
                del cierre. Estaba embebido en este mientras no existia 'aviso-versiones'. */}
            {!soloLectura && !vbDocumentacion.firmado && (
              <BotonGuardarPaso
                estado={estadoDePaso('documentacion')}
                onGuardar={() => guardarPaso('documentacion')}
                etiqueta="Guardar documentación"
              />
            )}
            {/* 🚦 TERCER Y ULTIMO ESLABON: los reportes formales de las pruebas. Con este
                firmado el Vo.Bo. queda completo y se abre el paso de Implantacion. */}
            {!soloLectura && (
              <CampoVistoBueno
                firmado={vbDocumentacion.firmado}
                habilitado={vbDocumentacion.habilitado}
                motivo={vbDocumentacion.motivo}
                anulaOtros={hayAlgunVoBo}
                guardando={voBoMutation.isPending}
                onDar={() => darVistoBueno('documentacion')}
                onNegar={negarVistoBueno}
              />
            )}
            {bloqueCorreoVistoBueno()}
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso('documentacion'))}
              onSalir={salir}
            />
          </div>
        )

      case 'vobo':
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Vo.Bo.</h3>
            <p className="text-xs text-muted-foreground">
              Las tres firmas de IMPL_VOBO, en el orden en que se dan. Cada una se
              otorga en su propio panel; acá sólo se ven.
            </p>
            {voBo !== null ? (
              <CampoVoBo voBo={voBo} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Todavía no se envió nada de la verificación, así que no hay
                Vo.Bo. que mostrar.
              </p>
            )}
            {bloqueCorreos('vobo')}
            {/* ⚠️ Este paso NO tiene boton de guardar ni de firmar, y no es un olvido:
                cada visto bueno se da en SU panel, con el boton de ahi. Si se firmara
                tambien aca habria dos lugares para lo mismo y uno de los dos iba a quedar
                sin el solo-lectura del panel. Lo que se ve aca es el resumen. */}
            {/* 🚦 LA PUERTA: a Implantacion se pasa SOLO con las tres banderas. El
                freno de verdad es el tope de maxStep en el hook (vale tambien para el
                stepper y para el arrastre del carrusel); esto es el aviso en pantalla. */}
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso('vobo'))}
              onSalir={salir}
              siguienteDeshabilitado={!voBoListo}
              motivoSiguiente={`Faltan ${String(
                3 - voBoListos,
              )} de 3: Implantación se abre con el Vo.Bo. completo`}
            />
          </div>
        )

      // 📌 PASOS DINAMICOS: los dos ultimos del cierre de produccion.
      case 'implantacion':
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Implantación</h3>
            {/* Las dos fechas son de solo lectura: viven en SOL_N_IMPLANTACION y se
                cargaron en el paso de registro. Lo que SI guarda este paso es el cambio de
                estado -- SOL_N_IMPLANTACION_RESULTADO mas el ID_ESTADO de la solicitud --,
                que es el editor que este comentario anticipaba cuando no existia la tabla. */}
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">
                  Fecha de implantación planeada
                </dt>
                <dd>{campos.fechaPlanteada || 'sin definir'}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  Fecha de implantación real
                </dt>
                <dd>{campos.fechaReal || 'sin definir'}</dd>
              </div>
            </dl>
            <Separator />
            {/* 🚦 LOS DOS MOTIVOS por los que este editor no escribe: que sea una
                consulta, o que al Vo.Bo. le falte alguna de las tres banderas. Era el unico
                panel al que no se le pasaba `disabled={soloLectura}`, asi que desde
                "Consultar" se le podia cambiar el estado a una solicitud. */}
            <CampoImplantacion
              idPrefix="sol-impl"
              estadoVigente={
                estadosQuery.data?.find(
                  (e) => String(e.idEstado) === campos.estadoId,
                )?.estado ?? null
              }
              estados={estadosQuery.data}
              cargandoEstados={estadosQuery.isLoading}
              estadoId={resultadoEstadoId}
              onCambiarEstado={setResultadoEstadoId}
              comentario={resultadoComentario}
              onCambiarComentario={setResultadoComentario}
              historial={resultados}
              cargandoHistorial={resultadosQuery.isLoading}
              onGuardar={registrarResultado}
              guardando={registrarResultadoMutation.isPending}
              listoParaGuardar={resultadoListoParaGuardar}
              disabled={soloLectura || !voBoListo}
              motivoBloqueo={
                !voBoListo
                  ? `El Vo.Bo. todavía no está completo (${String(
                      voBoListos,
                    )} de 3): el estado no se cambia hasta que checklist, pruebas y documentación estén los tres.`
                  : 'Es una consulta: el estado de la solicitud no se cambia desde acá.'
              }
            />
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso('implantacion'))}
              onSalir={salir}
            />
          </div>
        )

      case 'aviso-versiones':
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Aviso de nuevas versiones</h3>
            <CampoAvisoVersiones
              idPrefix="sol-aviso"
              valor={aviso}
              onCambiar={setAviso}
              disabled={soloLectura}
            />
            {/* ⚠️ YA NO HAY UN ENVIO FINAL. Antes este paso tenia el boton "Finalizar y
                enviar" que mandaba los cuatro paneles juntos; ahora cada paso se guarda
                solo y este solo guarda SU reporte. Si algun paso quedo sin guardar, el
                resumen lo muestra en ambar. */}
            {!soloLectura && (
              <BotonGuardarPaso
                estado={estadoDePaso('aviso-versiones')}
                onGuardar={() => guardarPaso('aviso-versiones')}
                etiqueta="Guardar aviso de versiones"
              />
            )}
            {bloqueCorreos('aviso-versiones')}
            {hayPasosSinGuardar && (
              <p className="text-xs text-alerta-texto">
                Quedan pasos con algo escrito sin guardar: están marcados en ámbar en
                el resumen.
              </p>
            )}
            <Button
              variant="outline"
              onClick={accion === 'crear' ? crearOtra : salir}
              className="w-fit"
            >
              {accion === 'crear' ? 'Crear otra solicitud' : etiquetaSalir}
            </Button>
          </div>
        )
    }
  }

  // Sin el ResizablePanel ya nadie le da altura al Card, asi que "h-full" no estira
  // nada: el Card crece con su contenido y el que scrollea es el carrusel de adentro.
  const tarjetaFormulario = (
    <Card className="min-w-0">
      <CardContent>
        <Carousel
          setApi={setApi}
          opts={{ watchDrag: false }}
          className="w-full"
          orientation="vertical"
        >
          <CarouselContent className="h-(--alto-pasos-wizard)">
            {pasos.map((paso) => (
              <CarouselItem key={paso} className="overflow-y-auto">
                {contenidoPaso(paso)}
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </CardContent>
      <CardFooter className="justify-between">
        <Button variant="outline" onClick={anterior} disabled={current === 0}>
          Atrás
        </Button>
        {accion !== null && (
          <Button variant="outline" onClick={empezarDeNuevo} size="sm">
            <RotateCcwIcon />
            Empezar de nuevo
          </Button>
        )}
      </CardFooter>
    </Card>
  )

  // 🔎 TRAZA TEMPORAL: con accion en null, pasosDe() devuelve [] y el carrusel se dibuja
  // sin un solo slide -- la pantalla queda "en blanco" sin ningun error.
  traza("FormularioImplantaciones render", {
    accion,
    cuantosPasos: pasos.length,
    pasos,
    catalogosListos,
  })

  return (
    <section className="mb-12 w-full">
      {/* ◽ RESUMEN -- EL LAYOUT: dos columnas en escritorio, apilado en movil. Es CSS
          puro, por eso ya no hace falta medir el viewport con useMediaQuery.

          Antes esto era un ResizablePanelGroup (resumen | formulario) con arrastre y boton
          de colapsar. Se cambio por un flex porque esos tres primitivos existen en dos
          sabores incompatibles: la version Base UI acepta panelRef/collapsedSize y la de
          shadcn clasico (react-resizable-panels) no, y el formulario explotaba con
          "Cannot read properties of null (reading 'useRef')" al entrar a crear.

          El arrastre y el colapsado se perdieron a cambio. El hook sigue exportando
          resumenPanelRef, resumenColapsado y alternarResumen, asi que volver atras no
          cuesta nada. */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Sticky para que el resumen acompañe el scroll del formulario. No hace falta
            esconderlo a mano: ResumenImplantacionCadena devuelve null mientras no haya
            secciones. Los 280px son el PANEL_RESUMEN.defecto que usaba el panel. */}
        <div className="lg:sticky lg:top-4 lg:w-[280px] lg:shrink-0">
          <ResumenImplantacionCadena secciones={seccionesResumen} />
        </div>

        {/* min-w-0: sin el, el overflow-y-auto del carrusel no se deja encoger y desborda. */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {pasosNavegacion}
          {tarjetaFormulario}
        </div>
      </div>
    </section>
  )
}
