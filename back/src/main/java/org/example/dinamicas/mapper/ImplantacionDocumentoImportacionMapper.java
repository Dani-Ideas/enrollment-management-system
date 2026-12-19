package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.ImplantacionDocumentoImportacionDto;
import org.example.dinamicas.model.ImplantacionDocumentoImportacionEty;
import org.example.estaticos.mapper.CatDocumentoMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.util.List;

/**
 * 🐯 Solo el camino de salida. La entrada no pasa por MapStruct: para armar una fila hay que
 * resolver el documento y decidir que hacer con cada celda del Word, y eso vive en el
 * service, donde se puede rechazar una fila sin tumbar las demas.
 *
 * Ya no usa MiniFormEstMapper ni CatEtapaImplantacionMapper: SOL_R_IMPLANTACION_DOCUMENTO no
 * tiene esas columnas. El unico catalogo anidado es CAT_DOCUMENTO.
 */
@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {CatDocumentoMapper.class, SolNImplantacionMapper.class})
public interface ImplantacionDocumentoImportacionMapper {
    @Mapping(target = "idImplantacion", source = "solicitud")
    ImplantacionDocumentoImportacionDto toDto(ImplantacionDocumentoImportacionEty entidad);

    List<ImplantacionDocumentoImportacionDto> toDtoList(List<ImplantacionDocumentoImportacionEty> entidades);
}
