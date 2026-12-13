package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

public record NotificacionImplantacionDto(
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
