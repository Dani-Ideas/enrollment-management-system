package org.example.estaticos.dto;

import java.io.Serializable;

public record CatComponenteDto(
        Long id,
        String nombre
) implements Serializable {
}
