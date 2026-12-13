import { createFileRoute, redirect } from "@tanstack/react-router"

// 🧭 NAVEGACION -- esta ruta YA NO monta el formulario: redirige al menu de Solicitudes.
//
// Antes era la unica forma de entrar al wizard sin pasar por el menu, y para saber que
// hacer leia "?accion=" y "?ambiente=" de la URL. Esa via se elimino: el formulario recibe
// la accion y el ambiente SOLO por props (ver FormularioImplantaciones), que es como ya
// entraba desde el menu.
//
// Queda como redirect y no borrada para que un favorito o un link viejo a
// /formulario-implantacion?accion=actualizar siga llevando a alguna parte util -- el menu,
// donde se elige lo mismo en dos clicks -- en vez de dar 404. El search que traiga se
// ignora, que es justamente el punto.
export const Route = createFileRoute("/formulario-implantacion")({
  beforeLoad: () => {
    throw redirect({ to: "/solicitudes" })
  },
})
