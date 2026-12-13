package org.example.estaticos.dto;

import java.io.Serializable;

public record CatTipoPruebaDto(
        Long id,
        String nombre
) implements Serializable {
}
