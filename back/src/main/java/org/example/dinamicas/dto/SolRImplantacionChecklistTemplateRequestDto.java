package org.example.dinamicas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.io.Serializable;
import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Alta de filas de plantilla para UNA etapa.
//
// Ya no lleva `nombre` ni `tipoArquitectura`: la plantilla es la etapa.

public record SolRImplantacionChecklistTemplateRequestDto(
        @NotNull Long idEtapaImplantacion,
        @NotEmpty @Valid List<SolRImplantacionChecklistTemplateFilaRequestDto> filas
) implements Serializable {
}
