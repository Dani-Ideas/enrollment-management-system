package org.example.dinamicas.dto;

import java.io.Serializable;

// 📋 PLANTILLAS DE CHECKLIST -- Una fila de plantilla.

public record ImplantacionChecklistTemplateFilaDto(
        String seccion,
        String actividad,
        String descripcion,
        String conexion,
        String comentario
) implements Serializable {
}
