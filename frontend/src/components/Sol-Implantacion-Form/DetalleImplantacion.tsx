import type { ImplantacionVistaDTO } from "@/api/types"

export function DetalleImplantacion({ implantacion }: { implantacion: ImplantacionVistaDTO }) {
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
      <dd>{implantacion.fechaImplantacionPlanteada}</dd>
      {implantacion.fechaImplantacionReal && (
        <>
          <dt className="text-muted-foreground">Fecha real</dt>
          <dd>{implantacion.fechaImplantacionReal}</dd>
        </>
      )}
      {implantacion.descripcion && (
        <>
          <dt className="text-muted-foreground">Descripción</dt>
          <dd>{implantacion.descripcion}</dd>
        </>
      )}
    </dl>
  )
}
