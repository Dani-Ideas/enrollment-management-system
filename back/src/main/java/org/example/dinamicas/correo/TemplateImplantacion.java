package org.example.dinamicas.correo;

import java.util.ArrayList;
import java.util.List;

// 📧 LAS PLANTILLAS DE CORREO, DEL LADO DEL SERVIDOR.
public final class TemplateImplantacion {
    private TemplateImplantacion() {}

    public record ContextoSolicitud(
            Long solicitudId,
            String proyecto,
            String version,
            String sistema,
            String ambiente,
            String estado,
            String descripcion,
            String fechaPlanteada,
            String fechaReal,
            String responsableProyecto,
            String responsableDesarrollo,
            String responsableImplantacion) {
    }

    public record ContextoPaso(
            String paso,
            String titulo,
            String resumen,
            List<String> detalles,
            List<String> pendientes) {
        public ContextoPaso {
            detalles = detalles == null ? List.of() : List.copyOf(detalles);
            pendientes = pendientes == null ? List.of() : List.copyOf(pendientes);
        }
    }

    public enum PlantillaId {
        AVISO,
        DETALLE,
        ACCION;

        public static PlantillaId desde(String valor) {
            if (valor == null || valor.isBlank()) {
                return AVISO;
            }
            try {
                return PlantillaId.valueOf(valor.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                return AVISO;
            }
        }
    }

    public static String generarAsunto(PlantillaId plantilla, ContextoSolicitud s, ContextoPaso p) {
        String ref = referenciaSolicitud(s);
        String proyecto = tituloProyecto(s);
        return switch (plantilla) {
            case AVISO -> "[Implantación %s] %s · %s".formatted(ref, p.titulo(), proyecto);
            case DETALLE -> "[Implantación %s] %s — detalle · %s".formatted(ref, p.titulo(), proyecto);
            case ACCION -> "[Implantación %s] %s: se requiere su revisión · %s".formatted(ref, p.titulo(), proyecto);
        };
    }

    public static String generarCuerpo(PlantillaId plantilla, ContextoSolicitud s, ContextoPaso p) {
        List<String> lineas = new ArrayList<>();
        lineas.add("Buen día:");
        lineas.add("");

        switch (plantilla) {
            case AVISO -> {
                lineas.add(p.resumen());
                lineas.add("");
                lineas.addAll(bloqueSolicitud(s));
                lineas.add("");
                lineas.add("Quedamos atentos a cualquier observación.");
            }
            case DETALLE -> {
                lineas.add(p.resumen());
                lineas.add("");
                lineas.addAll(bloqueSolicitud(s));
                lineas.add("");
                lineas.addAll(p.detalles());
                lineas.add("");
                lineas.addAll(bloqueResponsables(s));
                lineas.add("");
                lineas.add("Cualquier corrección sobre lo anterior, nos avisan.");
            }
            case ACCION -> {
                lineas.add(p.resumen() + " Les pedimos su revisión para poder continuar.");
                lineas.add("");
                lineas.addAll(bloqueSolicitud(s));
                lineas.add("");
                if (p.pendientes().isEmpty()) {
                    lineas.add("No quedan puntos pendientes de nuestro lado.");
                } else {
                    lineas.add("Puntos pendientes:");
                    lineas.addAll(p.pendientes());
                }
                lineas.add("");
                lineas.addAll(bloqueResponsables(s));
                lineas.add("");
                lineas.add("Quedamos a la espera de su respuesta.");
            }
        }
        return texto(lineas);
    }

    public static String referenciaSolicitud(ContextoSolicitud s) {
        return s.solicitudId() == null ? "(sin número todavía)" : "#" + s.solicitudId();
    }

    private static String tituloProyecto(ContextoSolicitud s) {
        return "%s %s".formatted(valor(s.proyecto()), valor(s.version())).trim();
    }

    private static List<String> bloqueSolicitud(ContextoSolicitud s) {
        List<String> lineas = new ArrayList<>();
        lineas.add("Solicitud de implantación: " + referenciaSolicitud(s));
        lineas.add("Proyecto: " + tituloProyecto(s));
        lineas.add("Sistema: " + valor(s.sistema()));
        lineas.add("Ambiente: " + valor(s.ambiente()));
        if (!valor(s.estado()).isEmpty()) {
            lineas.add("Estado: " + valor(s.estado()));
        }
        if (!valor(s.fechaPlanteada()).isEmpty()) {
            lineas.add("Fecha planteada: " + valor(s.fechaPlanteada()));
        }
        if (!valor(s.fechaReal()).isEmpty()) {
            lineas.add("Fecha real: " + valor(s.fechaReal()));
        }
        return lineas;
    }

    private static List<String> bloqueResponsables(ContextoSolicitud s) {
        return List.of(
                "Responsable de proyecto: " + valor(s.responsableProyecto()),
                "Responsable de desarrollo: " + valor(s.responsableDesarrollo()),
                "Responsable de implantación: " + valor(s.responsableImplantacion()));
    }

    private static String texto(List<String> lineas) {
        return String.join("\n", lineas).replaceAll("\n{3,}", "\n\n").trim();
    }

    private static String valor(String texto) {
        return texto == null ? "" : texto.trim();
    }
}
