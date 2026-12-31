package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateFilaRequestDto;
import org.example.dinamicas.model.SolRImplantacionChecklistTemplateEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

// 📋 PLANTILLAS DE CHECKLIST -- Mapea FILA <-> entidad; el agregado lo arma el service.
//
// El id y el orden viven dentro del @EmbeddedId, asi que se leen y escriben por `id.id` e
// `id.orden` en vez de ser campos planos de la entidad.

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface SolRImplantacionChecklistTemplateMapper extends RequestResponseMapper<
        SolRImplantacionChecklistTemplateEty,
        SolRImplantacionChecklistTemplateFilaRequestDto,
        SolRImplantacionChecklistTemplateDto> {
    @Override
    @Mapping(target = "id", source = "id.id")
    @Mapping(target = "orden", source = "id.orden")
    @Mapping(target = "idEtapaImplantacion", source = "idEtapaImplantacion.id")
    SolRImplantacionChecklistTemplateDto toDto(SolRImplantacionChecklistTemplateEty entidad);

    // La clave y la etapa NO vienen de la fila del request: las pone el service (el id lo
    // genera la secuencia, el orden es la posicion y la etapa viaja en el padre).
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "idEtapaImplantacion", ignore = true)
    SolRImplantacionChecklistTemplateEty toEntity(SolRImplantacionChecklistTemplateFilaRequestDto dto);
}
