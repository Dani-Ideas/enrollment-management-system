import { useEffect } from "react";
import { Outlet } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CATALOGOS_GENERALES_QUERY } from "@/api/client";
import { Toaster } from "@/components/ui/toast";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/navegacion/AppSidebar";
import { BuscadorGlobal } from "@/components/navegacion/BuscadorGlobal";
import { MenuPerfil } from "@/components/perfil/MenuPerfil";
import { PerfilProvider } from "@/components/perfil/PerfilContexto";
import { useSeccionActiva } from "@/components/navegacion/useSecciones";

// 🧭 NAVEGACION -- El armazon: SidebarProvider + SidebarInset + barra de arriba.

export function RootLayout() {
  const queryClient = useQueryClient();
  const seccionActiva = useSeccionActiva();

  useEffect(() => {
    queryClient.prefetchQuery(CATALOGOS_GENERALES_QUERY);
  }, [queryClient]);

  return (
    <TooltipProvider>
      {/* 👤 PERFILES: el perfil activo, para toda la app. */}
      <PerfilProvider>
        <SidebarProvider>
          <AppSidebar />

          <SidebarInset className="min-w-0">
            {/* 🏷️ BANNER de marca. Esta en TODAS las rutas, por eso vive aca y no en una
                pagina. Va dentro del SidebarInset y arriba de la barra de seccion, asi que
                el sidebar le queda al lado y no debajo.

                Es un color (bg-banner, definido en index.css) y no la imagen porque
                frontend/src/assets/banner-proyecto-debut.png todavia no esta en este repo. Cuando
                entre, esto se reemplaza por:

                  <img src={bannerDebut} alt="" className="h-auto w-full shrink-0" />

                con `import bannerDebut from '@/assets/banner-proyecto-debut.png'` arriba. La imagen es
                de 2000x87, asi que conviene dejarla escalar sola con h-auto en vez de
                clavarle una altura. */}
            <div className="flex h-14 shrink-0 items-center bg-banner px-4 text-banner-texto">
              <span className="truncate text-base font-semibold tracking-wide">
                Proyecto Debut · Solicitudes de implantación
              </span>
            </div>

            {/* La barra de seccion. A la derecha van el buscador y, separado, el menu de
                perfil: 👤 PERFILES viene de UiV2Fiction y el banner de UiV2, asi que esta
                barra es la union de las dos ramas, no la de ninguna de las dos. */}
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-4" />
              <span className="hidden truncate text-sm font-medium sm:inline">
                {seccionActiva?.label ?? "Inicio"}
              </span>
              <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2">
                <BuscadorGlobal />
                <Separator orientation="vertical" className="h-4" />
                <MenuPerfil />
              </div>
            </header>

            <main className="w-full min-w-0 flex-1 px-4 pt-8 pb-20 md:px-6 lg:px-8">
              <Outlet />
            </main>
          </SidebarInset>

          <Toaster />
        </SidebarProvider>
      </PerfilProvider>
    </TooltipProvider>
  );
}
