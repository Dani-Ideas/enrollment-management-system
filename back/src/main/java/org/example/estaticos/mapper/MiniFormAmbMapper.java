package org.example.estaticos.mapper;

import org.example.estaticos.dto.MiniFormAmbDto;
import org.example.estaticos.model.MiniFormAmbEty;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface MiniFormAmbMapper {
    MiniFormAmbDto toDto(MiniFormAmbEty ambiente);
}
