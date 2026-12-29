package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.SolRImplantacionDocumentoDto;
import org.example.dinamicas.model.SolRImplantacionDocumentoEty;
import org.example.estaticos.mapper.CatDocumentoMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.util.List;

/**
 * 🐯 Solo el camino de salida. La entrada no pasa por MapStruct: para armar una fila hay que
 * resolver el documento y decidir que hacer con cada celda del Word, y eso vive en el
 * service, donde se puede rechazar una fila sin tumbar las demas.
 *
 * Vuelve a usar MiniFormEstMapper porque la tabla ya tiene ID_ESTADO. Sigue sin usar
 * CatEtapaImplantacionMapper: la etapa no tiene columna.
 */
@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {CatDocumentoMapper.class, SolNImplantacionMapper.class, MiniFormEstMapper.class})
public interface SolRImplantacionDocumentoMapper {
    @Mapping(target = "idImplantacion", source = "solicitud")
    SolRImplantacionDocumentoDto toDto(SolRImplantacionDocumentoEty entidad);

    List<SolRImplantacionDocumentoDto> toDtoList(List<SolRImplantacionDocumentoEty> entidades);
}
