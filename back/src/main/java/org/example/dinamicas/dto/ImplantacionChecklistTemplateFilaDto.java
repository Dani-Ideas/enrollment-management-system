package org.example.dinamicas.dto;

import java.io.Serializable;

// 📋 PLANTILLAS DE CHECKLIST -- Una fila de plantilla, con la forma de proyectoDebut
// (SolRImplantacionChecklistTemplateDto): id propio, orden y la FK a la etapa.

public record ImplantacionChecklistTemplateFilaDto(
        Long id,
        Integer orden,
        Long idEtapaImplantacion,
        String seccion,
        String actividad,
        String descripcion,
        String conexion,
        String comentario
) implements Serializable {
}
