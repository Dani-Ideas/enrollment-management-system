package org.example.estaticos.mapper;

import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.model.CatTipoPruebaEty;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface CatTipoPruebaMapper {

    CatTipoPruebaDto toDto(CatTipoPruebaEty tipoPrueba);
}
