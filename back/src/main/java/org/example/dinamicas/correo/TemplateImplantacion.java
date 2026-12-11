package org.example.dinamicas.correo;

import java.util.ArrayList;
import java.util.List;

// 📧 LAS PLANTILLAS DE CORREO, DEL LADO DEL SERVIDOR.
//
// Es el puerto de frontend/src/components/Sol-Implantacion-Form/plantillasCorreo.ts, y
// sigue la misma idea de fondo, que es la que hace que esto se pueda mantener:
//
//   1. el contexto de la SOLICITUD -> ContextoSolicitud: quien es, que proyecto, que
//      ambiente. Es el mismo en todos los correos, los mande el paso que los mande;
//   2. el contexto del PASO        -> ContextoPaso: como se llama ese paso, que paso en el
//      y que quedo pendiente;
//   3. las PLANTILLAS              -> generarAsunto()/generarCuerpo(): tono y forma. Leen
//      ContextoPaso de forma GENERICA (titulo/resumen/detalles/pendientes) y nunca
//      preguntan "¿sos el de checklist?".
//
// Consecuencia practica: mover el correo a otro paso, o agregar un paso, no toca este
// archivo. Solo cambia quien arma el ContextoPaso.
//
// El texto es el MISMO que el del front, palabra por palabra, a proposito: el usuario ve en
// el wizard exactamente lo que despues sale. Si se cambia una frase aca, se cambia alla.
//
// Equivale a TemplateImplantacion / TemplateDespliegue de proyectoDebut, con una
// diferencia: alla las plantillas son HTML con estilos en linea (<h3 style=...>) y aca son
// TEXTO PLANO. Es lo que el front muestra y deja editar; para pasar a HTML se cambia esta
// clase y se prende CorreoDto.setHtml(true) en el servicio, sin tocar nada mas.
//
// Vive en dinamicas/ y no en comun/ porque es del dominio de las implantaciones; comun/correo
// solo sabe de CorreoDto.
public final class TemplateImplantacion {

    private TemplateImplantacion() {}

    // ------------------------------------------------------------------------
    // 1. El contexto de la solicitud
    // ------------------------------------------------------------------------

    // Espejo de ContextoSolicitud en plantillasCorreo.ts. Todo es texto ya resuelto: aca
    // no se traducen ids de catalogo ni se formatean fechas -- eso lo hizo quien armo el
    // contexto, que es el unico que tiene los catalogos a mano.
    public record ContextoSolicitud(
            // null mientras la solicitud no existe todavia (alta sin confirmar).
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

    // ------------------------------------------------------------------------
    // 2. El contexto del paso
    // ------------------------------------------------------------------------

    // Espejo de ContextoPaso en plantillasCorreo.ts. Nada de esto nombra un paso concreto:
    // es la forma generica que las tres plantillas saben leer.
    public record ContextoPaso(
            String paso,
            // Como se llama el paso DENTRO del correo (no es la etiqueta del stepper).
            String titulo,
            // Una sola linea: que fue lo que paso en este paso.
            String resumen,
            // El detalle completo, un renglon por cosa. Puede venir vacio.
            List<String> detalles,
            // Lo que falta. Si hay algo aca, la plantilla ACCION lo pide explicitamente.
            List<String> pendientes) {

        public ContextoPaso {
            detalles = detalles == null ? List.of() : List.copyOf(detalles);
            pendientes = pendientes == null ? List.of() : List.copyOf(pendientes);
        }
    }

    // ------------------------------------------------------------------------
    // 3. Las tres plantillas
    // ------------------------------------------------------------------------

    public enum PlantillaId {
        // Dos lineas: que paso y en que solicitud.
        AVISO,
        // Todo lo cargado en el paso, renglon por renglon.
        DETALLE,
        // Pide respuesta y enumera lo que falta.
        ACCION;

        // Tolerante a proposito: el front manda "aviso" | "detalle" | "accion" en
        // minuscula, y un valor desconocido NO puede tirar abajo el envio. Cae en AVISO,
        // que es la mas corta y la que menos dice de mas.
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

    // ------------------------------------------------------------------------
    // Bloques y utilidades -- mismas funciones que en plantillasCorreo.ts
    // ------------------------------------------------------------------------

    public static String referenciaSolicitud(ContextoSolicitud s) {
        return s.solicitudId() == null ? "(sin número todavía)" : "#" + s.solicitudId();
    }

    private static String tituloProyecto(ContextoSolicitud s) {
        return "%s %s".formatted(valor(s.proyecto()), valor(s.version())).trim();
    }

    // Las lineas de identificacion de la solicitud. Estado y las dos fechas se omiten si
    // vienen vacias, igual que en el front: un renglon "Estado: " no dice nada.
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

    // Junta los renglones y colapsa los saltos de linea de mas que dejan los bloques
    // vacios, para que un paso sin detalles no mande un correo lleno de huecos. Es el
    // texto() de plantillasCorreo.ts: replace(/\n{3,}/g, "\n\n").trim().
    private static String texto(List<String> lineas) {
        return String.join("\n", lineas).replaceAll("\n{3,}", "\n\n").trim();
    }

    private static String valor(String texto) {
        return texto == null ? "" : texto.trim();
    }
}
