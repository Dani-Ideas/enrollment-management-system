package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.ComponenteDto;
import org.example.dinamicas.dto.ComponenteRequestDto;
import org.example.dinamicas.model.ImplComponenteEty;
import org.example.comun.RequestResponseMapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.Mapper;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface ComponenteMapper extends RequestResponseMapper<ImplComponenteEty, ComponenteRequestDto, ComponenteDto> {
    @Override
    @Mapping(target = "componente", source = "nombre")
    @Mapping(target = "ubicacion", source = "descripcion")
    ComponenteDto toDto(ImplComponenteEty entidad);

    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "nombre", source = "componente")
    @Mapping(target = "descripcion", source = "ubicacion")
    ImplComponenteEty toEntity(ComponenteRequestDto dto);
}
