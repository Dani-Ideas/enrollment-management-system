package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateFilaDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateFilaRequestDto;
import org.example.dinamicas.model.ImplantacionChecklistTemplateEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

// 📋 PLANTILLAS DE CHECKLIST -- Mapea FILA <-> entidad; el agregado lo arma el service.

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface ImplantacionChecklistTemplateMapper extends RequestResponseMapper<
        ImplantacionChecklistTemplateEty,
        ImplantacionChecklistTemplateFilaRequestDto,
        ImplantacionChecklistTemplateFilaDto> {
    @Override
    ImplantacionChecklistTemplateFilaDto toDto(ImplantacionChecklistTemplateEty entidad);

    @Override
    @Mapping(target = "orden", ignore = true)
    @Mapping(target = "nombre", ignore = true)
    @Mapping(target = "tipoArquitectura", ignore = true)
    ImplantacionChecklistTemplateEty toEntity(ImplantacionChecklistTemplateFilaRequestDto dto);
}
