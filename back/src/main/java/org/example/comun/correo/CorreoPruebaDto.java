package org.example.comun.correo;

import java.util.List;

// ⭐ PRUEBA DE CORREO -- lo que el front manda y lo que se le contesta.
//
// Es la version MINIMA del envio: no hay solicitud, ni plantilla, ni destinatarios, ni
// paso del wizard. El front solo manda la señal ("ejecuta el correo automatizado") y, si
// quiere, un par de datos sueltos para reconocer de donde salio.
//
// Por que existe, aparte del envio de verdad: cuando el aviso de implantacion no llega,
// hay cuatro sospechosos encadenados (la pantalla, el armado del texto, la resolucion de
// destinatarios y el SMTP). Esta ruta saltea los tres primeros, asi que si ESTA llega el
// problema esta arriba, y si tampoco llega el problema es el SMTP o el remitente. Es un
// divisor de problemas, no una funcionalidad.
public final class CorreoPruebaDto {

    private CorreoPruebaDto() {}

    // El asunto y el cuerpo son FIJOS a proposito: si el front pudiera mandarlos, esta
    // ruta dejaria de ser una prueba del canal y volveria a probar lo que manda el front.
    public static final String ASUNTO = "⭐ Mensaje automatizado";
    public static final String CUERPO =
            "Hola este es un mensaje automatizado de prueba favor de no responder.";

    // Todo opcional: la prueba tiene que poder dispararse con el cuerpo {} vacio. Lo que
    // llegue se agrega al final del correo y se escribe en el log del servidor, que es
    // donde se termina mirando.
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

    // Misma forma que NotificacionImplantacionDto para que la pantalla no tenga que
    // aprender un segundo formato de respuesta.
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
