package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.estaticos.mapper.CatTipoPruebaMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.mapstruct.InheritConfiguration;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {MiniFormEstMapper.class, CatTipoPruebaMapper.class})
public interface ImplantacionPruebaMapper extends RequestResponseMapper<ImplantacionPruebaEty, ImplantacionPruebaRequestDto, ImplantacionPruebaDto> {
    @Override
    @Mapping(target = "idImplantacion", source = "solicitud.id")
    @Mapping(target = "idTipoPrueba", source = "tipoPrueba")
    @Mapping(target = "idEstado", source = "estado")
    ImplantacionPruebaDto toDto(ImplantacionPruebaEty entidad);

    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "tipoPrueba", source = "idTipoPrueba")
    @Mapping(target = "estado", source = "idEstado")
    ImplantacionPruebaEty toEntity(ImplantacionPruebaRequestDto dto);

    // ⭐ La misma fila desde el envio agregado, sin ID_IMPLANTACION. Ver el desdeFila() del
    // mapper de checklist: el nombre distinto evita que MapStruct tenga dos toEntity()
    // candidatos para el mismo destino.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "tipoPrueba", source = "idTipoPrueba")
    @Mapping(target = "estado", source = "idEstado")
    ImplantacionPruebaEty desdeFila(ImplantacionPruebaFilaRequestDto fila);

    @InheritConfiguration(name = "toEntity")
    void actualizarDesde(@MappingTarget ImplantacionPruebaEty entidad, ImplantacionPruebaRequestDto dto);
}
