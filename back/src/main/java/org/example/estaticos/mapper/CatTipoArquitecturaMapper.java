package org.example.estaticos.mapper;

import org.example.estaticos.dto.CatTipoArquitecturaDto;
import org.example.estaticos.model.CatTipoArquitecturaEty;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

// 📋 PLANTILLAS DE CHECKLIST -- solo convierte. La FK la resuelve el ServiceImpl contra
// CatTipoArquitecturaRepository.

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface CatTipoArquitecturaMapper {
    CatTipoArquitecturaDto toDto(CatTipoArquitecturaEty tipoArquitectura);
}
