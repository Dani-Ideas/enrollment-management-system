package org.example.dinamicas.dto;

import java.io.Serializable;

// 📋 PLANTILLAS DE CHECKLIST -- Una fila de plantilla, con la forma de proyectoDebut
// (SolRImplantacionChecklistTemplateDto): id propio, orden y la FK a la etapa.
//
// id y orden son Integer porque asi estan en SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE, donde los
// dos juntos forman la PK. En el JSON son numeros igual, asi que el front no cambia.

public record SolRImplantacionChecklistTemplateDto(
        Integer id,
        Integer orden,
        Long idEtapaImplantacion,
        String seccion,
        String actividad,
        String descripcion,
        String conexion,
        String comentario
) implements Serializable {
}
