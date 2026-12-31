package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Una plantilla: la ETAPA y sus filas.
//
// No existe en proyectoDebut, donde el endpoint devuelve filas sueltas. Es el agregado que
// necesita el listado de la pantalla, que ofrece una plantilla por etapa: agrupar del lado
// del front obligaria a traer todo y rearmarlo en cada render.
//
// Ya no lleva `nombre`: la plantilla se identifica por su etapa.

public record SolRImplantacionChecklistTemplateAgrupadaDto(
        Long idEtapaImplantacion,
        String etapaImplantacion,
        List<SolRImplantacionChecklistTemplateDto> filas
) implements Serializable {
}
