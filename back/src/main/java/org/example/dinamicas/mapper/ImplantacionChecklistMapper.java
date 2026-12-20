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
    @Mapping(target = "idImplantacion", source = "solicitud")
    @Mapping(target = "idEtapaImplantacion", source = "etapa")
    @Mapping(target = "idEstado", source = "estado")
    @Mapping(target = "idResponsable", source = "responsable")
    ImplantacionChecklistDto toDto(ImplantacionChecklistEty entidad);

    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "etapa", ignore = true)
    @Mapping(target = "estado", ignore = true)
    @Mapping(target = "responsable", ignore = true)
    ImplantacionChecklistEty toEntity(ImplantacionChecklistRequestDto dto);

    @InheritConfiguration(name = "toEntity")
    void actualizarDesde(@MappingTarget ImplantacionChecklistEty entidad, ImplantacionChecklistRequestDto dto);
}
