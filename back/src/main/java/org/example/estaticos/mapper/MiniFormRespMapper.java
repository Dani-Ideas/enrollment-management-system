package org.example.estaticos.mapper;

import org.example.estaticos.dto.MiniFormRespDto;
import org.example.estaticos.model.MiniFormRespEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface MiniFormRespMapper {
    @Mapping(target = "idResponsable", source = "id")
    MiniFormRespDto toDto(MiniFormRespEty responsable);
}
