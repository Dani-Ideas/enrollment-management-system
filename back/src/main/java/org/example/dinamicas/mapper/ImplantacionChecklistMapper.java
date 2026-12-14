package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistFilaRequestDto;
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
        uses = {MiniFormEstMapper.class, MiniFormRespMapper.class, CatEtapaImplantacionMapper.class})
public interface ImplantacionChecklistMapper extends RequestResponseMapper<ImplantacionChecklistEty, ImplantacionChecklistRequestDto, ImplantacionChecklistDto> {
    @Override
    @Mapping(target = "idImplantacion", source = "solicitud.id")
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

    // ⭐ La misma fila, pero desde el envio agregado: sin ID_IMPLANTACION adentro.
    //
    // Se llama "desdeFila" y no "toEntity" a proposito. Un segundo toEntity() dejaria dos
    // candidatos con el mismo nombre para el mismo destino, y MapStruct tiene que resolver
    // cual usa cuando genera toEntity(List<...>) de RequestResponseMapper: con nombres
    // distintos no hay nada que resolver.
    //
    // "solicitud" queda en ignore igual que en toEntity: el padre lo setea el servicio, que
    // es el unico que tiene la entidad ya cargada y verificada.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "etapa", source = "idEtapaImplantacion.id")
    @Mapping(target = "estado", source = "idEstado.idEstado")
    @Mapping(target = "responsable", source = "idResponsable.idResponsable")
    ImplantacionChecklistEty desdeFila(ImplantacionChecklistFilaRequestDto fila);

    @InheritConfiguration(name = "toEntity")
    void actualizarDesde(@MappingTarget ImplantacionChecklistEty entidad, ImplantacionChecklistRequestDto dto);
}
