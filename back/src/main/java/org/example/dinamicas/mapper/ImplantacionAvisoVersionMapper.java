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

    // Sin @Mapping para el id: con la PK compartida el id de la entidad YA es el de la
    // solicitud, asi que la copia directa alcanza.
    @Override
    ImplantacionAvisoVersionDto toDto(ImplantacionAvisoVersionEty entidad);

    // id ignorado: lo deriva @MapsId de la solicitud, que setea el servicio.
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    ImplantacionAvisoVersionEty toEntity(ImplantacionAvisoVersionRequestDto dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    void actualizarDesde(@MappingTarget ImplantacionAvisoVersionEty entidad, ImplantacionAvisoVersionRequestDto dto);
}
