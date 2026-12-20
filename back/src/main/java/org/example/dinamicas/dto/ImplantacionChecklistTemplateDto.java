package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Una plantilla: nombre + arquitectura + filas.

public record ImplantacionChecklistTemplateDto(
        String nombre,
        Long tipoArquitecturaId,
        String tipoArquitectura,
        List<ImplantacionChecklistTemplateFilaDto> filas
) implements Serializable {
}
