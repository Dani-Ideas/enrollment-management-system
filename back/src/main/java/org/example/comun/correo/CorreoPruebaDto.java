package org.example.comun.correo;

import java.util.List;

// ⭐ PRUEBA DE CORREO -- lo que el front manda y lo que se le contesta.
public final class CorreoPruebaDto {
    private CorreoPruebaDto() {}

    public static final String ASUNTO = "⭐ Mensaje automatizado";
    public static final String CUERPO =
            "Hola este es un mensaje automatizado de prueba favor de no responder.";

    public record Peticion(
            String pantalla,
            String paso,
            Long solicitudId,
            String nota
    ) {
        public Peticion {
            pantalla = pantalla == null ? "" : pantalla.trim();
            paso = paso == null ? "" : paso.trim();
            nota = nota == null ? "" : nota.trim();
        }

        public boolean vacia() {
            return pantalla.isEmpty() && paso.isEmpty() && nota.isEmpty() && solicitudId == null;
        }
    }

    public record Respuesta(
            boolean enviado,
            boolean simulado,
            boolean fallo,
            String mensaje,
            String asunto,
            List<String> destinatarios
    ) {
        public Respuesta {
            destinatarios = destinatarios == null ? List.of() : List.copyOf(destinatarios);
        }
    }
}
