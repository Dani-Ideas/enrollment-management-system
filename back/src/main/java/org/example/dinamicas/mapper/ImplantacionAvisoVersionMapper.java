package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionAvisoVersionDto;
import org.example.dinamicas.dto.ImplantacionAvisoVersionRequestDto;
import org.example.dinamicas.model.ImplantacionAvisoVersionEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface ImplantacionAvisoVersionMapper extends RequestResponseMapper<ImplantacionAvisoVersionEty, ImplantacionAvisoVersionRequestDto, ImplantacionAvisoVersionDto> {

    @Override
    @Mapping(target = "solicitudId", source = "solicitud.id")
    ImplantacionAvisoVersionDto toDto(ImplantacionAvisoVersionEty entidad);

    @Override
    @Mapping(target = "solicitud", ignore = true)
    ImplantacionAvisoVersionEty toEntity(ImplantacionAvisoVersionRequestDto dto);

    @Mapping(target = "solicitud", ignore = true)
    void actualizarDesde(@MappingTarget ImplantacionAvisoVersionEty entidad, ImplantacionAvisoVersionRequestDto dto);
}
