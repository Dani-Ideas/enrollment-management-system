package org.example.dinamicas.dto;

import java.io.Serializable;

public record ComponenteDto(
        Long id,
        String componente,
        String version,
        String ubicacion
) implements Serializable {
}
