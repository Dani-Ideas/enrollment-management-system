// 🔎 TRAZA DE NAVEGACION -- ARCHIVO TEMPORAL, se borra cuando el bug este cerrado.
//
// Por que existe: la hoja de DrillMenu2 que inyecta el formulario "aparece" un instante
// (el scroll arranca hacia abajo) y se va, sin error en pantalla. Para saber si el
// problema es que el contenido nunca entra al arbol, que entra y se desmonta, o que entra
// con alto cero, hace falta ver la SECUENCIA de lo que pasa en un solo clic.
//
// No usa import.meta.env.DEV a proposito: asi tambien se ve en el EAR desplegado en
// GlassFish, que es donde se esta probando. Se apaga cambiando esta constante a false.
export const TRAZA_NAV = true

export function traza(etiqueta: string, datos?: Record<string, unknown>): void {
  if (!TRAZA_NAV) return
  if (datos === undefined) {
    console.log(`🔎 [nav] ${etiqueta}`)
    return
  }
  console.log(`🔎 [nav] ${etiqueta}`, datos)
}
