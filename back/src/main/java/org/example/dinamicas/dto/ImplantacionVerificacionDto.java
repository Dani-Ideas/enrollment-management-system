package org.example.dinamicas.dto;

import lombok.Builder;

import java.io.Serializable;
import java.util.List;

@Builder
public record ImplantacionVerificacionDto(
        Long idImplantacion,
        List<ImplantacionChecklistDto> checklist,
        List<ImplantacionPruebaDto> pruebas,
        ImplantacionDocumentoDto documento,
        ImplantacionAvisoVersionDto avisoVersiones,
        ImplantacionVoBoDto voBo,
        List<ImplantacionDocumentoImportacionDto> documentosImportados
) implements Serializable {
}
