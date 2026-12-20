package org.example.estaticos.mapper;

import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface CatEtapaImplantacionMapper {
    CatEtapaImplantacionDto toDto(CatEtapaImplantacionEty etapa);
}
