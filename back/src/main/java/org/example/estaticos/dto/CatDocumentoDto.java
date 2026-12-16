package org.example.estaticos.dto;

import java.io.Serializable;

public record CatDocumentoDto(
        Long id,
        String documento,
        boolean proyectoTi
) implements Serializable {
}
