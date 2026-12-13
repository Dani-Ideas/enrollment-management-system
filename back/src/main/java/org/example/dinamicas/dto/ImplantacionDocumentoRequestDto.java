package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

public record ImplantacionDocumentoRequestDto(
        boolean completo,
        @NotNull @Size(max = 100) String comentario
) implements Serializable {
}
