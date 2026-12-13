import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorHttp } from "./api/client";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { router } from "./router";
import "./index.css";

// 🔁 LAS PETICIONES, CONTROLADAS. Por defecto TanStack Query reintenta 3 veces CUALQUIER
// error y vuelve a pedir cada vez que la ventana recupera el foco. Sobre un 404 eso son
// cuatro peticiones condenadas por cada intento, y otras cuatro cada vez que volvés a la
// pestaña -- lo que en la consola se ve como un bucle.
//
// La regla: un 4xx es culpa del pedido (no existe, falta un dato, no está autorizado) y
// repetirlo da exactamente lo mismo, así que NO se reintenta. Un error de red o un 5xx sí
// puede ser pasajero: hasta 2 reintentos.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (intentos, error) => {
        const status = error instanceof ErrorHttp ? error.status : null;
        if (status !== null && status >= 400 && status < 500) return false;
        return intentos < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Un POST/PUT no se repite solo: reintentar un alta puede crear dos solicitudes.
      retry: false,
    },
  },
});

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
