package org.example.estaticos.dto;

import java.io.Serializable;

public record CatTipoSistemaUsoDto(
        Long id,
        String nombre
) implements Serializable {
}
