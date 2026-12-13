import { Link } from "@tanstack/react-router"
import { GraduationCapIcon, HouseIcon } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { useSeccionActiva, useSecciones } from "./useSecciones"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: el sidebar que esta en todas las rutas.
//
// Solo navegacion. No hay grupo de "Ambientes" ni pie con contadores: no se tocan
// listados aca, asi que el sidebar no pide datos y no depende de ninguna query.

export function AppSidebar() {
  const secciones = useSecciones()
  const activa = useSeccionActiva()
  // toggleSidebar es el MISMO que usa el SidebarTrigger de RootLayout y el atajo de
  // teclado: sale del contexto del SidebarProvider, asi que los tres mandan sobre un solo
  // estado y no hay forma de que se desincronicen. En movil alterna el drawer, no el
  // ancho -- eso lo decide el propio hook, no este archivo.
  const { toggleSidebar } = useSidebar()

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* Dice en que seccion estas Y expande/contrae, que es la tercera forma de
                hacerlo junto al SidebarTrigger de la barra de arriba y el SidebarRail del
                borde. NO navega: para eso estan los items de abajo.

                Es un <button> de verdad (SidebarMenuButton rinde uno por defecto y pasa
                onClick al elemento), asi que entra en el orden de tabulacion y responde a
                Enter y Espacio sin que haya que agregarle nada. Antes estaba `disabled`,
                que justamente lo sacaba del foco. */}
            <SidebarMenuButton
              size="lg"
              onClick={toggleSidebar}
              tooltip={activa?.label ?? "Inicio"}
            >
              <GraduationCapIcon />
              <span className="font-semibold">{activa?.label ?? "Inicio"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegación</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={activa === undefined} tooltip="Inicio" render={<Link to="/" />}>
                  <HouseIcon />
                  <span>Inicio</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {secciones.map((seccion) => {
                const Icono = seccion.icon
                return (
                  <SidebarMenuItem key={seccion.id}>
                    <SidebarMenuButton
                      isActive={seccion.id === activa?.id}
                      tooltip={seccion.label}
                      render={<Link to={seccion.to} />}
                    >
                      <Icono />
                      <span>{seccion.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}
