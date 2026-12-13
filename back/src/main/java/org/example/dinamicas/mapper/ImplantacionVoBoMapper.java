package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.ImplantacionVoBoDto;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI, uses = MiniFormEstMapper.class)
public interface ImplantacionVoBoMapper {
    ImplantacionVoBoDto toDto(ImplantacionVoBoEty entidad);

    // El estado llega como id suelto y sale como objeto anidado: de las dos conversiones se
    // encarga MiniFormEstMapper (desdeId y toDto), por eso el uses de arriba.
    //
    // nullValuePropertyMappingStrategy = IGNORE: un idEstado null NO pisa el estado
    // guardado. Sin esto, cualquier PUT que no mande la revision (el recalculador, o un
    // guardado de paneles) la borraria. A las tres banderas no las afecta: son primitivas
    // boolean y nunca son null.
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "estado", source = "idEstado")
    void actualizarDesde(@MappingTarget ImplantacionVoBoEty entidad, ImplantacionVoBoRequestDto dto);
}
