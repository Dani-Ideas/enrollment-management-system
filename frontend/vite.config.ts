import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Generacion AUTOMATICA del arbol de rutas: lee src/routes/ y escribe
    // src/routeTree.gen.ts. Va antes de react() porque tiene que generar el archivo
    // antes de que el plugin de React procese los imports.
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias usado por shadcn/ui ("@/components/...", "@/lib/utils", etc.)
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  // El WAR se despliega bajo /proyecto-debut-des/, no en la raiz del dominio -- sin
  // esto, los <script>/<link> del index.html generado apuntarian a rutas absolutas
  // equivocadas (la raiz del servidor en vez del context root del WAR).
  base: "/proyecto-debut-des/",
  build: {
    // El build de produccion cae directo dentro del WAR de Jakarta EE, para que
    // GlassFish lo sirva como parte del mismo artefacto desplegado (monolito).
    outDir: "../back/src/main/webapp",
    emptyOutDir: true,
  },
  server: {
    // Solo aplica en `npm run dev` (localhost:5173) -- reenvia las llamadas a la API
    // hacia GlassFish sin que el navegador vea un origen distinto, asi no hace falta CORS.
    proxy: {
      "/proyecto-debut-des/api": "http://localhost:8080",
    },
  },
});
