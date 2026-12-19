package org.example.estaticos.mapper;

import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.model.MiniFormEstEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface MiniFormEstMapper {
    @Mapping(target = "idEstado", source = "id")
    MiniFormEstDto toDto(MiniFormEstEty estado);
}
