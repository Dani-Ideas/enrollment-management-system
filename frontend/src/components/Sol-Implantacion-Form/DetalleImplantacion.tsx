import type { ComponenteEditable, VistaImplantacion } from './types'

// Pinta UNA solicitud como texto. Recibe el view model plano (VistaImplantacion), nunca el
// DTO del backend: ahi `estado`, `sistema` y los responsables son OBJETOS, y meter un
// objeto en el JSX no lo dibuja -- tira en runtime.
//
// vistaDesdeDto() y vistaDesdeCampos() (types.ts) son los dos unicos caminos para llegar
// aca: una solicitud que ya existe, y la vista previa de una que todavia no.
export function DetalleImplantacion({
  implantacion,
  componentes,
}: {
  implantacion: VistaImplantacion
  // 🧩 LOS COMPONENTES, opcionales a proposito: no viven en VistaImplantacion (son una
  // lista 1:N, no un campo) y no todos los lugares que pintan este detalle los tienen a
  // mano. Donde se pasan -- la confirmacion del alta -- se dibuja la tabla abajo; donde
  // no, el detalle queda igual que antes.
  componentes?: ComponenteEditable[]
}) {
  return (
    <div className="space-y-4">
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
    </dl>

      {componentes !== undefined && (
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground">
            Componentes ({componentes.length})
          </p>
          {componentes.length === 0 ? (
            // No deberia pasar -- el backend contesta 409 sin al menos uno --, pero si el
            // paso se alcanza con la lista vacia conviene decirlo y no dibujar una tabla
            // sin filas, que se lee como si no existieran los componentes.
            <p className="rounded border border-alerta bg-alerta/10 px-2 py-1 text-xs text-alerta-texto">
              Todavía no se cargó ningún componente. La solicitud necesita al menos uno.
            </p>
          ) : (
            <ul className="divide-y divide-dashed divide-input rounded-lg border border-input">
              {componentes.map((componente, indice) => (
                <li
                  key={`${componente.componente}-${componente.version}-${indice}`}
                  className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 p-2.5 text-sm"
                >
                  <span className="text-muted-foreground">Componente</span>
                  <span>{componente.componente}</span>
                  <span className="text-muted-foreground">Versión</span>
                  <span>{componente.version}</span>
                  <span className="text-muted-foreground">Ubicación</span>
                  <span className="break-all">{componente.ubicacion}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
