package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;
import org.example.dinamicas.model.ImplantacionChecklistEty;
import org.example.estaticos.mapper.CatEtapaImplantacionMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.example.estaticos.mapper.MiniFormRespMapper;
import org.mapstruct.InheritConfiguration;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {MiniFormEstMapper.class, MiniFormRespMapper.class, CatEtapaImplantacionMapper.class,
                SolNImplantacionMapper.class})
public interface ImplantacionChecklistMapper extends RequestResponseMapper<ImplantacionChecklistEty, ImplantacionChecklistRequestDto, ImplantacionChecklistDto> {
    @Override
    // `solicitud` y no `solicitud.id`: el DTO lleva el objeto entero. SolNImplantacionMapper
    // esta en los uses para que MapStruct sepa convertirlo.
    @Mapping(target = "idImplantacion", source = "solicitud")
    @Mapping(target = "idEtapaImplantacion", source = "etapa")
    @Mapping(target = "idEstado", source = "estado")
    @Mapping(target = "idResponsable", source = "responsable")
    ImplantacionChecklistDto toDto(ImplantacionChecklistEty entidad);

    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "etapa", source = "idEtapaImplantacion.id")
    @Mapping(target = "estado", source = "idEstado.idEstado")
    @Mapping(target = "responsable", source = "idResponsable.idResponsable")
    ImplantacionChecklistEty toEntity(ImplantacionChecklistRequestDto dto);

    // ❗ ACA HABIA un desdeFila(ImplantacionChecklistFilaRequestDto): la misma fila pero
    //    sin ID_IMPLANTACION adentro, para el envio agregado. Se fue con el: las filas que
    //    llegan hoy traen su idImplantacion, asi que alcanza con toEntity().

    @InheritConfiguration(name = "toEntity")
    void actualizarDesde(@MappingTarget ImplantacionChecklistEty entidad, ImplantacionChecklistRequestDto dto);
}
