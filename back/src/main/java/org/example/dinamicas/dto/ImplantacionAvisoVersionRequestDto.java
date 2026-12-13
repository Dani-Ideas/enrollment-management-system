package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

public record ImplantacionAvisoVersionRequestDto(
        @NotNull @Size(max = 100) String reporte
) implements Serializable {
}
