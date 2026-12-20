package org.example.estaticos.dto;

import java.io.Serializable;

public record CatEtapaImplantacionDto(
        Long id,
        String nombre
) implements Serializable {
}
