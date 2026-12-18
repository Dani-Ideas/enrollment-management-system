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

    // Sin @Mapping para el id: con la PK compartida el id de la entidad YA es el de la
    // solicitud, asi que la copia directa alcanza.
    // id_implantacion <- id: con la PK compartida el id de la entidad YA es el de la
    // solicitud, pero el nombre del campo cambia, asi que el @Mapping es obligatorio.
    @Override
    @Mapping(target = "id_implantacion", source = "id")
    ImplantacionDocumentoDto toDto(ImplantacionDocumentoEty entidad);

    // id ignorado: lo deriva @MapsId de la solicitud, que setea el servicio.
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    ImplantacionDocumentoEty toEntity(ImplantacionDocumentoRequestDto dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    void actualizarDesde(@MappingTarget ImplantacionDocumentoEty entidad, ImplantacionDocumentoRequestDto dto);
}
