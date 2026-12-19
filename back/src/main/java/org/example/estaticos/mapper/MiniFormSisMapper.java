package org.example.estaticos.mapper;

import org.example.estaticos.dto.MiniFormSisDto;
import org.example.estaticos.model.MiniFormSisEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface MiniFormSisMapper {
    @Mapping(target = "idSistema", source = "id")
    MiniFormSisDto toDto(MiniFormSisEty sistema);
}
