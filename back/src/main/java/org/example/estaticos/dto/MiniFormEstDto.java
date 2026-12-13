package org.example.estaticos.dto;

import java.io.Serializable;

public record MiniFormEstDto(
        Long idEstado,
        String estado
) implements Serializable {
}
