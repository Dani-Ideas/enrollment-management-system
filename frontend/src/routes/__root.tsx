import { createRootRoute } from "@tanstack/react-router"
import { RootLayout } from "@/pages/RootLayout"

// 🧭 NAVEGACION -- raiz del arbol de rutas. Con generacion automatica, este archivo es el
// layout de TODA la app: lo que antes era createRootRoute() a mano en router.tsx.
export const Route = createRootRoute({
  component: RootLayout,
})
