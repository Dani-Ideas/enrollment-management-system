package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionDocumentoDto;
import org.example.dinamicas.dto.ImplantacionDocumentoRequestDto;
import org.example.dinamicas.model.ImplantacionDocumentoEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface ImplantacionDocumentoMapper extends RequestResponseMapper<ImplantacionDocumentoEty, ImplantacionDocumentoRequestDto, ImplantacionDocumentoDto> {

    @Override
    @Mapping(target = "solicitudId", source = "solicitud.id")
    ImplantacionDocumentoDto toDto(ImplantacionDocumentoEty entidad);

    @Override
    @Mapping(target = "solicitud", ignore = true)
    ImplantacionDocumentoEty toEntity(ImplantacionDocumentoRequestDto dto);

    @Mapping(target = "solicitud", ignore = true)
    void actualizarDesde(@MappingTarget ImplantacionDocumentoEty entidad, ImplantacionDocumentoRequestDto dto);
}
