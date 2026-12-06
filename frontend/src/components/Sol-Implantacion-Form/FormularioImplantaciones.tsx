import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { useSearch } from "@tanstack/react-router"
import {
  type Accion,
  CampoAvisoVersiones,
  BotonesEnvio,
  CampoCatalogo,
  CampoResponsables,
  CampoRegistroSol,
  CampoDatosProyecto,
  CampoSelect,
  CampoVistaDetalle,
  CampoRegistroChecklist,
  DetalleImplantacion,
  CampoDocumentacion,
  type PasoCadena,
  PANEL_RESUMEN,
  PasosNavegacion,
  CampoRegistroPruebas,
  ResumenImplantacionCadena,
  CampoVoBo,
  CampoCorreoAviso,
  contextoDelPaso,
  PASOS_CON_CORREO,
  type ContextoSolicitud,
  type DatosPasos,
  useSolImplantacionForm,
} from "@/components/Sol-Implantacion-Form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Spinner } from "@/components/ui/spinner"
import {
  CheckCircle2Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  RotateCcwIcon,
  TriangleAlertIcon,
} from "lucide-react"

const DURACION_TRANSFORMACION_MS = 500

// 📧 CORREOS DE AVISO: PASOS_CON_CORREO sale de plantillasCorreo.ts -- cambiar ESA lista
// mueve el correo de paso sin tocar nada de aca.
function esNotificable(paso: PasoCadena): boolean {
  return PASOS_CON_CORREO.includes(paso)
}

// ◽ RESUMEN -- LA ANIMACION (opcional): el fantasma que vuela del paso a su fila del resumen.
//
// BLINDADO a proposito, porque este componente se saca SOLO: mientras "transformacion" no
// vuelva a null queda un div position:fixed z-50 del tamaño del formulario encima de TODA
// la app. Dos candados: un temporizador que lo saca aunque la transicion nunca arranque, y
// "pointer-events-none" (NO es cosmetico: sin eso un fantasma pegado se come los clicks).
function TransformacionPaso({
  desde,
  hasta,
  onTerminar,
}: {
  desde: DOMRect
  hasta: DOMRect
  onTerminar: () => void
}) {
  const [rect, setRect] = useState(desde)
  const terminadoRef = useRef(false)

  // onTransitionEnd dispara UNA VEZ POR PROPIEDAD y el temporizador puede ganarles.
  function terminar() {
    if (terminadoRef.current) return
    terminadoRef.current = true
    onTerminar()
  }

  useEffect(() => {
    terminadoRef.current = false
    const cuadro = requestAnimationFrame(() => setRect(hasta))
    const limite = setTimeout(terminar, DURACION_TRANSFORMACION_MS + 150)
    return () => {
      cancelAnimationFrame(cuadro)
      clearTimeout(limite)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasta])

  return (
    <div
      aria-hidden
      onTransitionEnd={terminar}
      className="pointer-events-none fixed z-50 rounded-xl border bg-card shadow-2xl ring-foreground/20 ease-in-out"
      style={{
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        transitionProperty: "top, left, width, height",
        transitionDuration: `${DURACION_TRANSFORMACION_MS}ms`,
      }}
    />
  )
}

// Pie de cada paso: seguir al siguiente, o salir cuando no hay siguiente.
function PieNivel({
  hayPasoSiguiente,
  textoSinSiguiente,
  etiquetaSalir,
  onSiguiente,
  onSalir,
  children,
}: {
  hayPasoSiguiente: boolean
  textoSinSiguiente?: string
  etiquetaSalir: string
  onSiguiente: () => void
  onSalir: () => void
  children?: ReactNode
}) {
  return (
    <>
      {!hayPasoSiguiente && textoSinSiguiente !== undefined && (
        <p className="text-sm text-muted-foreground">{textoSinSiguiente}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {children}
        {hayPasoSiguiente ? (
          <Button onClick={onSiguiente} className="w-fit">
            Siguiente
          </Button>
        ) : (
          <Button variant="outline" onClick={onSalir} className="w-fit">
            {etiquetaSalir}
          </Button>
        )}
      </div>
    </>
  )
}

// Se puede usar de dos formas: como componente de la ruta /formulario-pago (lee ?accion= y
// ?ambiente= de la URL) o INYECTADO dentro de otra pantalla (DrillMenu2), donde la URL no
// trae nada y la accion llega por props. useSearch({strict:false}) es lo que permite lo
// segundo: devuelve {} en vez de tirar cuando el componente no cuelga de esa ruta.
export function FormularioImplantaciones({
  accion: accionProp,
  ambiente: ambienteProp,
}: {
  accion?: Accion
  ambiente?: string
  // Inyectado debajo de un menu: la pantalla que lo contiene ya tiene titulo y forma de
  // volver, asi que el encabezado propio sobra y se ve duplicado.
} = {}) {
  const busqueda = useSearch({ strict: false }) as { accion?: Accion; ambiente?: string }
  const wizard = useSolImplantacionForm({
    accion: accionProp ?? busqueda.accion,
    ambiente: ambienteProp ?? busqueda.ambiente,
  })
  const {
    accion,
    empezarDeNuevo,
    esEscritorio,
    resumenPanelRef,
    resumenColapsado,
    setResumenColapsado,
    alternarResumen,
    // cardRef: lo sigue exportando el hook, pero aca NO se desestructura porque la
    // animacion esta apagada y tsconfig tiene noUnusedLocals.
    resumenRef,
    transformacion,
    limpiarTransformacion,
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
    cadenaMutation,
    enviarCadena,
    continuarCadena,
    seccionesResumen,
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
    hayAlgoQueGuardar,
    actualizarImplantacionMutation,
    guardarCambios,
    guardadoConfirmado,
    actualizarOtra,
    actualizarCargaMutation,
    consultarMutation,
    consultarOtra,
    cadenaLista,
  } = wizard

  const soloLectura = accion === "consultar"
  const salir = accion === "consultar" ? consultarOtra : actualizarOtra
  const etiquetaSalir = accion === "consultar" ? "Consultar otra solicitud" : "Actualizar otra solicitud"

  // 📧 CORREOS DE AVISO -- MAPEO 1, la solicitud. camposAVistaPrevia() ya resuelve los ids
  // de catalogo a su texto, que es justo lo que un correo tiene que decir ("Producción",
  // no "4").
  const vistaCorreo = camposAVistaPrevia(campos)
  const contextoSolicitud: ContextoSolicitud = {
    // En "crear", hasta que el alta no vuelve del backend no hay numero que citar.
    solicitudId: solicitudIdActual ?? crearImplantacionMutation.data?.solicitud.id ?? null,
    proyecto: vistaCorreo.proyecto,
    version: vistaCorreo.version,
    sistema: vistaCorreo.sistema,
    ambiente: vistaCorreo.ambiente,
    estado: vistaCorreo.estado,
    descripcion: vistaCorreo.descripcion ?? "",
    fechaPlanteada: vistaCorreo.fechaImplantacionPlanteada,
    fechaReal: vistaCorreo.fechaImplantacionReal ?? "",
    responsableProyecto: vistaCorreo.responsableProyecto,
    responsableDesarrollo: vistaCorreo.responsableDesarrollo,
    responsableImplantacion: vistaCorreo.responsableImplantacion,
  }

  // 📧 CORREOS DE AVISO -- MAPEO 2, lo que cada paso tiene para contar. contextoDelPaso()
  // elige que mirar segun el paso; aca solo se junta TODO lo que podria necesitar, mas los
  // tres buscadores que convierten un id de catalogo en su nombre.
  const datosPasos: DatosPasos = {
    componentes: accion === "crear" ? componentesNuevos : componentesEditables,
    checklist,
    pruebas,
    documento,
    aviso,
    voBo,
    nombreEstado: (id) => estadosQuery.data?.find((e) => String(e.id) === id)?.estado ?? "",
    nombreResponsable: (id) => responsablesQuery.data?.find((r) => String(r.id) === id)?.nombreLargo ?? "",
    nombreTipoPrueba: (id) => tiposPruebaQuery.data?.find((t) => String(t.id) === id)?.nombre ?? "",
  }

  // 📧 CORREOS DE AVISO -- QUE correo se prepara en QUE paso:
  //   - actualizar: el del propio paso, antes de pasar al siguiente. La solicitud ya
  //     existe y cada panel que se toca es algo que avisar en el momento.
  //   - crear: NINGUNO hasta el final. Durante el alta todavia no hay numero de solicitud
  //     ni paneles cargados, asi que los correos que correspondan se preparan juntos en el
  //     ULTIMO paso del flujo (pruebas fuera de produccion, Vo.Bo. en produccion).
  //   - consultar: ninguno, es de solo lectura.
  function correosDelPaso(paso: PasoCadena): PasoCadena[] {
    if (soloLectura || accion === null) return []
    if (accion === "crear") {
      return paso === pasos[pasos.length - 1] ? pasos.filter(esNotificable) : []
    }
    return esNotificable(paso) ? [paso] : []
  }

  function bloqueCorreos(paso: PasoCadena): ReactNode {
    const correos = correosDelPaso(paso)
    if (correos.length === 0) return null
    return (
      <div className="space-y-3 border-t pt-3">
        {correos.length > 1 && (
          <p className="text-xs text-muted-foreground">
            Avisos de la solicitud. Se preparan recién acá porque hasta ahora no había nada
            que contar.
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

  // ⭐ Mientras vuela el HTTP 2, la navegacion entera queda bloqueada (cadenaMutation.isPending).
  const pasosNavegacion = (
    <PasosNavegacion
      accion={accion}
      conPaneles={llevaPaneles}
      current={current}
      maxStep={maxStep}
      onIrAPaso={irAPaso}
      pasoEnCurso={cadenaMutation.isPending ? current : null}
      bloqueadoGlobalmente={cadenaMutation.isPending}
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
  const listoParaVerificar = accion === "crear" ? crearImplantacionMutation.isSuccess : cadenaLista

  // 📌 PASOS DINAMICOS -- NUCLEO DE LA PAGINA: un paso, un bloque. Como los slides se
  // generan recorriendo "pasos", es IMPOSIBLE que el carrusel y el stepper se
  // desincronicen: si un paso no esta en la lista, no existe ni su slide ni su numero.
  function contenidoPaso(paso: PasoCadena): ReactNode {
    switch (paso) {
      case "elegir-solicitud":
        return (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Elegí la solicitud que querés {soloLectura ? "consultar" : "actualizar"}. Se carga
              con su checklist, sus pruebas, su documentación y su Vo.Bo.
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
            {consultarMutation.isError && (
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertTitle>No se pudo cargar la solicitud</AlertTitle>
                <AlertDescription>{(consultarMutation.error as Error).message}</AlertDescription>
              </Alert>
            )}
            {actualizarCargaMutation.isError && (
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertTitle>No se pudo cargar la solicitud</AlertTitle>
                <AlertDescription>{(actualizarCargaMutation.error as Error).message}</AlertDescription>
              </Alert>
            )}
          </div>
        )

      case "registro":
        if (accion === "crear") {
          return (
            <div className="space-y-4">
              {/* 🔳 CLONAR -- LA PANTALLA: todo el ternario de abajo (boton + selector). */}
              {clonarAbierto ? (
                <div className="space-y-3 rounded-lg border border-dashed border-input p-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-medium">Elegí la solicitud a clonar</h4>
                    <Button variant="outline" size="sm" onClick={() => setClonarAbierto(false)}>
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
                <Button variant="outline" onClick={() => setClonarAbierto(true)} className="w-fit">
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
                componentes={componentesNuevos}
                onAgregarComponente={agregarComponenteNuevo}
                onCambiarComponente={cambiarComponenteNuevo}
                onQuitarComponente={quitarComponenteNuevo}
                descripcionAyudaComponentes="Obligatorio: al menos uno. Se crean después de la solicitud, ya con su id real como referencia."
                catalogoCompleto={catalogoCompleto}
                responsablesCompletos={responsablesCompletos}
                datosProyectoCompletos={datosProyectoCompletos}
                etiquetaAccion="Siguiente"
                onAccion={() => continuarCadena(pasoDe("confirmacion"))}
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
              <CampoDatosProyecto form={form} idPrefix="sol-ver" mostrarEjemplos={false} disabled />
              <PieNivel
                hayPasoSiguiente={llevaPaneles}
                textoSinSiguiente="Este ambiente no lleva checklist, pruebas ni documentación."
                etiquetaSalir={etiquetaSalir}
                onSiguiente={() => continuarCadena(trasPaso("registro"))}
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
              descripcionAyudaComponentes="Tiene que quedar al menos una."
              catalogoCompleto={catalogoCompleto}
              responsablesCompletos={responsablesCompletos}
              datosProyectoCompletos={datosProyectoCompletos}
              etiquetaAccion="Guardar cambios"
              onAccion={guardarCambios}
              deshabilitarAccion={!hayAlgoQueGuardar || actualizarImplantacionMutation.isPending}
            />
            {!hayAlgoQueGuardar && (
              <p className="text-xs text-muted-foreground">
                No se detectó ningún cambio todavía -- modificá algún campo o alguna
                componente para poder guardar.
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
                <AlertDescription>{(actualizarImplantacionMutation.error as Error).message}</AlertDescription>
              </Alert>
            )}
            <PieNivel
              hayPasoSiguiente={llevaPaneles}
              textoSinSiguiente="Este ambiente no lleva checklist, pruebas ni documentación."
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso("registro"))}
              onSalir={salir}
            />
          </div>
        )

      case "confirmacion":
        if (!crearImplantacionMutation.isSuccess) {
          return (
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Revisá antes de finalizar</h3>
              <DetalleImplantacion implantacion={camposAVistaPrevia(campos)} />
              {/* ⭐ Unico disparador del HTTP 1 (crear). */}
              <Button
                onClick={crearSolicitudConComponentes}
                disabled={!formularioCompleto || crearImplantacionMutation.isPending}
                className="w-fit"
              >
                Finalizar y crear
              </Button>
              {crearImplantacionMutation.isError && (
                <Alert variant="destructive">
                  <TriangleAlertIcon />
                  <AlertTitle>No se pudo crear la solicitud</AlertTitle>
                  <AlertDescription>{(crearImplantacionMutation.error as Error).message}</AlertDescription>
                </Alert>
              )}
            </div>
          )
        }
        return (
          <div className="space-y-4">
            <Alert>
              <CheckCircle2Icon />
              <AlertTitle>Solicitud #{crearImplantacionMutation.data.solicitud.id} creada</AlertTitle>
            </Alert>
            <DetalleImplantacion implantacion={crearImplantacionMutation.data.solicitud} />
            {crearImplantacionMutation.data.componentes.length > 0 && (
              <Alert>
                <CheckCircle2Icon />
                <AlertTitle>
                  {crearImplantacionMutation.data.componentes.length} componente
                  {crearImplantacionMutation.data.componentes.length === 1 ? "" : "es"} complementaria
                  {crearImplantacionMutation.data.componentes.length === 1 ? "" : "s"} creada
                  {crearImplantacionMutation.data.componentes.length === 1 ? "" : "s"}
                </AlertTitle>
              </Alert>
            )}
            <div className="flex flex-wrap gap-2">
              {llevaPaneles && (
                <Button
                  variant="outline"
                  onClick={() => continuarCadena(trasPaso("confirmacion"))}
                  className="w-fit"
                >
                  Continuar con el checklist
                </Button>
              )}
              <Button onClick={crearOtra} className="w-fit">
                Crear otra solicitud
              </Button>
            </div>
          </div>
        )

      case "checklist":
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Checklist</h3>
            <p className="text-xs text-muted-foreground">
              Cada fila es una actividad de IMPL_CHECKLIST: sección, actividad, descripción y
              conexión, con su estado y su responsable.
            </p>
            <CampoRegistroChecklist
              items={checklist}
              onAgregar={checklistAcciones.agregar}
              onCambiar={checklistAcciones.cambiar}
              onQuitar={checklistAcciones.quitar}
              estadosQuery={estadosQuery}
              responsablesQuery={responsablesQuery}
              disabled={soloLectura}
              plantillas={soloLectura ? undefined : plantillasChecklist}
              onAgregarVarias={soloLectura ? undefined : checklistAcciones.agregarVarias}
            />
            {bloqueCorreos("checklist")}
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso("checklist"))}
              onSalir={salir}
            />
          </div>
        )

      case "pruebas":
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
              disabled={soloLectura}
            />
            {bloqueCorreos("pruebas")}
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso("pruebas"))}
              onSalir={salir}
            />
          </div>
        )

      case "documentacion":
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Documentación</h3>
            <CampoDocumentacion idPrefix="sol-doc" valor={documento} onCambiar={setDocumento} disabled={soloLectura} />
            <CampoAvisoVersiones idPrefix="sol-doc" valor={aviso} onCambiar={setAviso} disabled={soloLectura} />
            <PieNivel
              hayPasoSiguiente
              etiquetaSalir={etiquetaSalir}
              onSiguiente={() => continuarCadena(trasPaso("documentacion"))}
              onSalir={salir}
            />
          </div>
        )

      case "vobo":
        if (!listoParaVerificar) return null
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Vo.Bo.</h3>
            <p className="text-xs text-muted-foreground">
              Lo calcula el backend al guardar: checklist, pruebas y documentación se marcan
              solas cuando están completas (IMPL_VOBO).
            </p>
            {voBo !== null ? (
              <CampoVoBo voBo={voBo} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Todavía no se envió nada de la verificación, así que no hay Vo.Bo. que mostrar.
              </p>
            )}
            {!soloLectura && (
              <BotonesEnvio
                hastaPaso={pasoDe("vobo")}
                mutation={cadenaMutation}
                onEnviar={enviarCadena}
              />
            )}
            {bloqueCorreos("vobo")}
            <Button variant="outline" onClick={accion === "crear" ? crearOtra : salir} className="w-fit">
              {accion === "crear" ? "Crear otra solicitud" : etiquetaSalir}
            </Button>
          </div>
        )
    }
  }

  // ◽ RESUMEN: cardRef lo usaba la animacion para medir desde donde sale el fantasma.
  // "h-full" hace falta: el Card llena el ResizablePanel de escritorio.
  const tarjetaFormulario = (
    <Card className="h-full min-w-0">
      <CardContent>
        <Carousel setApi={setApi} opts={{ watchDrag: false }} className="w-full" orientation="vertical">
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

  return (
    <section className="mb-12 w-full">
      {/* ◽ RESUMEN -- EL LAYOUT: en escritorio, ResizablePanelGroup (resumen | formulario). */}
      {esEscritorio ? (
        <div className="h-(--alto-wizard-escritorio)">
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel
              panelRef={resumenPanelRef}
              collapsible
              collapsedSize={PANEL_RESUMEN.colapsado}
              defaultSize={PANEL_RESUMEN.defecto}
              minSize={PANEL_RESUMEN.minimo}
              maxSize={PANEL_RESUMEN.maximo}
              onResize={(tamano) => setResumenColapsado(tamano.inPixels <= 0)}
            >
              {/* ◽ RESUMEN -- EL PANEL EN SI */}
              <ResumenImplantacionCadena ref={resumenRef} secciones={seccionesResumen} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel>
              {/* min-h-0: sin el, un hijo flex no se deja encoger y el overflow-y-auto
                  no scrollea nunca -- crece y desborda la tarjeta. */}
              <div className="flex h-full min-h-0 min-w-0 flex-col gap-4 overflow-y-auto">
                <div className="flex items-start gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="shrink-0"
                    onClick={alternarResumen}
                    title={resumenColapsado ? "Mostrar resumen" : "Ocultar resumen"}
                  >
                    {resumenColapsado ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
                  </Button>
                  <div className="min-w-0 flex-1">{pasosNavegacion}</div>
                </div>
                {tarjetaFormulario}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      ) : (
        <div className="w-full">
          {pasosNavegacion}
          {tarjetaFormulario}
        </div>
      )}

      {/* ◽ RESUMEN -- LA ANIMACION */}
      {transformacion && (
        <TransformacionPaso
          desde={transformacion.desde}
          hasta={transformacion.hasta}
          onTerminar={limpiarTransformacion}
        />
      )}
    </section>
  )
}
