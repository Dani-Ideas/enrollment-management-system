package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.ImplantacionDocumentoImportacionDto;
import org.example.dinamicas.model.ImplantacionDocumentoImportacionEty;
import org.example.estaticos.mapper.CatDocumentoMapper;
import org.example.estaticos.mapper.CatEtapaImplantacionMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.util.List;

/**
 * Solo el camino de salida. La entrada no pasa por MapStruct: para armar una fila hay que
 * resolver tres catalogos y decidir que hacer con cada celda del Word, y eso vive en el
 * service, donde se puede rechazar una fila sin tumbar las demas.
 */
@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {CatDocumentoMapper.class, MiniFormEstMapper.class, CatEtapaImplantacionMapper.class})
public interface ImplantacionDocumentoImportacionMapper {
    @Mapping(target = "idImplantacion", source = "id.idImplantacion")
    ImplantacionDocumentoImportacionDto toDto(ImplantacionDocumentoImportacionEty entidad);

    List<ImplantacionDocumentoImportacionDto> toDto(List<ImplantacionDocumentoImportacionEty> entidades);
}
