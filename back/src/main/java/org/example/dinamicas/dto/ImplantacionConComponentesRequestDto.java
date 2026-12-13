package org.example.dinamicas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.io.Serializable;
import java.util.List;

public record ImplantacionConComponentesRequestDto(
        @NotNull @Valid SolNImplantacionRequestDto implantacion,
        @Valid List<ComponenteRequestDto> componentes
) implements Serializable {
}
