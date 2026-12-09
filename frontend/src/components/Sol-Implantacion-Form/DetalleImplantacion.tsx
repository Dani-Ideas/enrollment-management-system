import type { VistaImplantacion } from './types'

// Pinta UNA solicitud como texto. Recibe el view model plano (VistaImplantacion), nunca el
// DTO del backend: ahi `estado`, `sistema` y los responsables son OBJETOS, y meter un
// objeto en el JSX no lo dibuja -- tira en runtime.
//
// vistaDesdeDto() y vistaDesdeCampos() (types.ts) son los dos unicos caminos para llegar
// aca: una solicitud que ya existe, y la vista previa de una que todavia no.
export function DetalleImplantacion({
  implantacion,
}: {
  implantacion: VistaImplantacion
}) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
      <dt className="text-muted-foreground">Proyecto</dt>
      <dd>{implantacion.proyecto}</dd>
      <dt className="text-muted-foreground">Versión</dt>
      <dd>{implantacion.version}</dd>
      <dt className="text-muted-foreground">Estado</dt>
      <dd>{implantacion.estado}</dd>
      <dt className="text-muted-foreground">Sistema</dt>
      <dd>{implantacion.sistema}</dd>
      <dt className="text-muted-foreground">Responsable de Proyecto</dt>
      <dd>{implantacion.responsableProyecto}</dd>
      <dt className="text-muted-foreground">Responsable de Desarrollo</dt>
      <dd>{implantacion.responsableDesarrollo}</dd>
      <dt className="text-muted-foreground">Responsable de Implantación</dt>
      <dd>{implantacion.responsableImplantacion}</dd>
      <dt className="text-muted-foreground">Ambiente</dt>
      <dd>{implantacion.ambiente}</dd>
      <dt className="text-muted-foreground">Fecha planteada</dt>
      <dd>{implantacion.fechaPlanteada}</dd>
      {implantacion.fechaReal !== null && (
        <>
          <dt className="text-muted-foreground">Fecha real</dt>
          <dd>{implantacion.fechaReal}</dd>
        </>
      )}
      {implantacion.descripcion !== null && (
        <>
          <dt className="text-muted-foreground">Descripción</dt>
          <dd>{implantacion.descripcion}</dd>
        </>
      )}
      {/* SOL_N_IMPLANTACION.ID_SOLICITUD_ANTERIOR: casi siempre null. Cuando no lo es,
          decirlo importa -- es la unica relacion entre dos solicitudes que hay. */}
      {implantacion.solicitudAnteriorId !== null && (
        <>
          <dt className="text-muted-foreground">Solicitud anterior</dt>
          <dd>#{implantacion.solicitudAnteriorId}</dd>
        </>
      )}
    </dl>
  )
}
