package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

// 📋 PLANTILLAS DE CHECKLIST -- Una fila en el alta.

public record SolRImplantacionChecklistTemplateFilaRequestDto(
        @NotNull @Size(max = 100) String seccion,
        @NotNull @Size(max = 100) String actividad,
        @NotNull @Size(max = 100) String descripcion,
        @NotNull @Size(max = 100) String conexion,
        @Size(max = 100) String comentario
) implements Serializable {
}
