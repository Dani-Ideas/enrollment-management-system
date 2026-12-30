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
    @Mapping(target = "idEtapaImplantacion", source = "etapaImplantacion.id")
    ImplantacionChecklistTemplateFilaDto toDto(ImplantacionChecklistTemplateEty entidad);

    // El id, el orden y la etapa NO vienen de la fila del request: los pone el service
    // (el id lo genera la secuencia, el orden es la posicion y la etapa viaja en el padre).
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "orden", ignore = true)
    @Mapping(target = "etapaImplantacion", ignore = true)
    ImplantacionChecklistTemplateEty toEntity(ImplantacionChecklistTemplateFilaRequestDto dto);
}
