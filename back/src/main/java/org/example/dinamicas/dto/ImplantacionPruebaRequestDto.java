package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

public record ImplantacionPruebaRequestDto(
        @NotNull Long idImplantacion,
        @NotNull Long idTipoPrueba,
        @NotNull Long idEstado,
        @NotNull @Size(max = 100) String ruta,
        @NotNull @Size(max = 100) String alcance,
        @NotNull @Size(max = 100) String resultado,
        @NotNull @Size(max = 100) String comentario
) implements Serializable {
}
