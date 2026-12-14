import { PlusIcon, Trash2Icon, TriangleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import {
  COLUMNAS,
  soloVersion,
  type CampoComponente,
  type ComponenteEditable,
} from './types'

// Las filas de IMPL_COMPONENTE. Minimo una con nombre y version: el backend contesta 409
// si llega sin ninguna, asi que la pantalla avisa antes de dejar avanzar.
interface SolNImplantacionComponenteEditorProps {
  componentes: ComponenteEditable[]
  agregarComponente: () => void
  quitarComponente: (indice: number) => void
  // El generico se fue a proposito. Era
  //   <K extends keyof SolNImplantacionComponenteRequestDto>(i, campo: K, valor: ...[K])
  // y eso incluye `id`, cuyo tipo es `number | null`: ninguna funcion que reciba
  // (indice, campo: CampoComponente, valor: string) encajaba, porque K podia ser "id".
  // CampoComponente ya excluye la PK, que es lo unico que este editor nunca toca.
  actualizarComponente: (
    indice: number,
    campo: CampoComponente,
    valor: string,
  ) => void
  componentesCompletos: boolean
  descripcionAyuda?: string
  cargando?: boolean
}

export function SolNImplantacionComponente({
  componentes,
  agregarComponente,
  quitarComponente,
  actualizarComponente,
  componentesCompletos,
  descripcionAyuda = 'Mínimo 1 componente. Cada uno representa un artefacto que se va a implantar en el ambiente elegido.',
  cargando = false,
}: SolNImplantacionComponenteEditorProps) {
  return (
    <FieldSet>
      <div className="mb-4 flex items-center justify-between">
        <FieldLabel>Componentes de la implantación</FieldLabel>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={agregarComponente}
        >
          <PlusIcon />
          Agregar componente
        </Button>
      </div>
      <FieldDescription className="mb-4">{descripcionAyuda}</FieldDescription>

      {cargando && (
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner /> Cargando componentes…
        </div>
      )}

      <div className="space-y-4">
        {componentes.map((componente, indice) => (
          <Card key={indice} className="p-4">
            <div className="mb-3 flex items-start justify-between">
              <span className="text-sm font-medium">
                Componente #{indice + 1}
              </span>
              {componentes.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => quitarComponente(indice)}
                  className="text-destructive hover:text-destructive"
                  aria-label="Quitar componente"
                >
                  <Trash2Icon />
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor={`componente-${indice}`}>
                  Nombre del componente
                </FieldLabel>
                <Input
                  id={`componente-${indice}`}
                  value={componente.componente}
                  onChange={(e) =>
                    actualizarComponente(indice, 'componente', e.target.value)
                  }
                  placeholder="Ej. api-facturacion"
                  maxLength={COLUMNAS.componente.nombre}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={`version-${indice}`}>Versión</FieldLabel>
                <Input
                  id={`version-${indice}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9.]*"
                  value={componente.version}
                  onChange={(e) =>
                    actualizarComponente(
                      indice,
                      'version',
                      soloVersion(e.target.value),
                    )
                  }
                  placeholder="Ej. 210"
                  maxLength={COLUMNAS.componente.version}
                  required
                />
              </Field>
              <Field>
                {/* NO es opcional: cae en IMPL_COMPONENTE.DESCRIPCION, que es
                    VARCHAR(100) NOT NULL. El label decia lo contrario. */}
                <FieldLabel htmlFor={`ubicacion-${indice}`}>Ubicación</FieldLabel>
                <Input
                  id={`ubicacion-${indice}`}
                  value={componente.ubicacion}
                  onChange={(e) =>
                    actualizarComponente(indice, 'ubicacion', e.target.value)
                  }
                  placeholder="Ej. /opt/app"
                  maxLength={COLUMNAS.componente.ubicacion}
                  required
                />
              </Field>
            </div>
          </Card>
        ))}
      </div>

      {!componentesCompletos && (
        <Alert variant="destructive" className="mt-4">
          <TriangleAlertIcon />
          <AlertTitle>Componentes incompletos</AlertTitle>
          <AlertDescription>
            Cada componente necesita nombre, versión y ubicación -- las tres columnas
            son obligatorias en la base -- y tiene que quedar al menos uno.
          </AlertDescription>
        </Alert>
      )}
    </FieldSet>
  )
}

// La pantalla lo importa como CampoComponentes, igual que el resto de los Campo*.
export { SolNImplantacionComponente as CampoComponentes }
