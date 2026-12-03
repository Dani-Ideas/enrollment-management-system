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
} from "@/components/ui/sidebar"
import { useSeccionActiva, useSecciones } from "./useSecciones"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: el sidebar que esta en todas las rutas.
//
// Solo navegacion. No hay grupo de "Ambientes" ni pie con contadores: no se tocan
// listados aca, asi que el sidebar no pide datos y no depende de ninguna query.

export function AppSidebar() {
  const secciones = useSecciones()
  const activa = useSeccionActiva()

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* Deshabilitado a proposito: no navega ni abre/cierra nada. Lo unico que
                hace es decir en que seccion estas, igual que el rotulo de la barra de
                arriba en RootLayout. Para expandir y contraer esta el SidebarTrigger de
                esa barra y el SidebarRail del borde. */}
            <SidebarMenuButton size="lg" disabled tooltip={activa?.label ?? "Inicio"}>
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
