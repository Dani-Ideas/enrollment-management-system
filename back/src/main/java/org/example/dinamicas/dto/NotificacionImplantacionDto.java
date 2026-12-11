package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

// La respuesta de POST /api/v2/correos/implantacion.
//
// Dice QUE se mando y A QUIEN, porque el front no lo sabe: los destinatarios los decide el
// servidor. El dialogo del wizard muestra esa lista, asi el usuario ve a quien le llego de
// verdad y no a quien escribio.
//
// "simulado" es la parte honesta: true significa que el servidor no tiene recurso de correo
// configurado y el mensaje quedo en su log en vez de salir. El front lo dice en pantalla --
// que el usuario crea que mando un correo que no se mando es peor que no tener la funcion.
public record NotificacionImplantacionDto(
        // enviado: salio, o quedo en el log en modo simulado -- en los dos casos el
        //          usuario no tiene nada que corregir.
        // simulado: quedo en el log porque el servidor no tiene recurso de correo.
        // fallo: el SMTP lo rechazo. Es el unico caso que el front muestra como error.
        boolean enviado,
        boolean simulado,
        boolean fallo,
        String mensaje,
        Long solicitudId,
        String asunto,
        List<String> destinatarios
) implements Serializable {

    public NotificacionImplantacionDto {
        destinatarios = destinatarios == null ? List.of() : List.copyOf(destinatarios);
    }
}
