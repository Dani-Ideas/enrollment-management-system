package org.example.dinamicas.dto;

import java.io.Serializable;

public record ImplantacionDocumentoDto(
        Long id,
        Long solicitudId,
        boolean completo,
        String comentario
) implements Serializable {
}
