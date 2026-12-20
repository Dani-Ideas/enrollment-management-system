package org.example.estaticos.mapper;

import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.model.CatDocumentoEty;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

import java.util.List;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
//
// Solo convierte. La resolucion de un id a su entidad la hace el ServiceImpl contra
// CatDocumentoRepository, igual que en el resto de los mappers de catalogo.
//
// En el proyecto real esta interfaz extiende GenericEntityMapper<CatDocumentoEty,
// CatDocumentoDto>, el equivalente de RequestResponseMapper para los catalogos, que tampoco
// resuelve ids. Aca se dejan los dos toDto sueltos para no inventar esa interfaz.
@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface CatDocumentoMapper {
    CatDocumentoDto toDto(CatDocumentoEty documento);

    List<CatDocumentoDto> toDtoList(List<CatDocumentoEty> documentos);
}
