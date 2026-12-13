import { createFileRoute } from "@tanstack/react-router"
import { EjemploRecordatoriosCorreos } from "@/pages/EjemploRecordatoriosCorreos"

// 🧪 EJEMPLO: ruta de la pantalla de referencia de ⏰ recordatorios y 📧 correos. Ver
// pages/EjemploRecordatoriosCorreos.tsx para por que existe.
export const Route = createFileRoute("/ejemplo-correos")({
  component: EjemploRecordatoriosCorreos,
})
