package org.example.dinamicas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;
import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Alta de plantilla.

public record ImplantacionChecklistTemplateRequestDto(
        @NotNull @Size(max = 100) String nombre,
        @NotNull Long tipoArquitectura,
        @NotEmpty @Valid List<ImplantacionChecklistTemplateFilaRequestDto> filas
) implements Serializable {
}
