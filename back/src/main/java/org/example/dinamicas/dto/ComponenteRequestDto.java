package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

public record ComponenteRequestDto(
        Long id,
        @NotBlank @Size(max = 100) String componente,
        @NotBlank @Size(max = 100) String version,
        @NotBlank @Size(max = 100) String ubicacion
) implements Serializable {
}
