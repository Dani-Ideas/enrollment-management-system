package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.ImplantacionVoBoDto;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface ImplantacionVoBoMapper {
    ImplantacionVoBoDto toDto(ImplantacionVoBoEty entidad);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    void actualizarDesde(@MappingTarget ImplantacionVoBoEty entidad, ImplantacionVoBoRequestDto dto);
}
