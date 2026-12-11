import { createRouter } from "@tanstack/react-router"
import { routeTree } from "./routeTree.gen"

// 🧭 NAVEGACION -- el arbol de rutas ya NO se arma a mano: lo genera el plugin de TanStack
// Router a partir de los archivos de src/routes/ (routeTree.gen.ts, que no se edita ni se
// commitea a mano). Este archivo solo crea el router y registra sus tipos.
export const router = createRouter({
  routeTree,
  basepath: "/proyecto-debut-des",
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}
