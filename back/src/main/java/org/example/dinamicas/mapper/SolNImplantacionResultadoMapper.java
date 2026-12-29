package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.util.List;

/**
 * 🪓 Slice de resultado. Solo salida y alta: el update no pasa por aca, el ServiceImpl asigna
 * el comentario a mano.
 *
 * ❗ SIN unmappedTargetPolicy.IGNORE a proposito. Es lo que tapaba el bug de SolRImplantacion-
 *    Documento: con IGNORE, un target que no empareja por nombre queda en null y el build no
 *    dice nada. Aca cada campo sin fuente esta ignorado explicito y lo demas lo exige el
 *    compilador.
 */
@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = MiniFormEstMapper.class)
public interface SolNImplantacionResultadoMapper
        extends RequestResponseMapper<SolNImplantacionResultadoEty, SolNImplantacionResultadoRequestDto, SolNImplantacionResultadoDto> {

    @Override
    @Mapping(target = "idImplantacion", source = "solicitud.id")
    SolNImplantacionResultadoDto toDto(SolNImplantacionResultadoEty entidad);

    /**
     * Solo pasa el comentario. El estado va ignorado porque el request trae el DTO y la
     * entidad necesita la fila administrada, que el ServiceImpl saca del catalogo.
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "idEstado", ignore = true)
    @Mapping(target = "fechaRegistro", ignore = true)
    SolNImplantacionResultadoEty toRequestEntity(SolNImplantacionResultadoRequestDto dto);

    /**
     * Los dos los exige RequestResponseMapper y delegan: abstractos, MapStruct ve toEntity y
     * toRequestEntity como dos candidatos del mismo mapeo y falla con "Ambiguous mapping
     * methods" al generar toEntityList.
     */
    @Override
    default SolNImplantacionResultadoEty toEntity(SolNImplantacionResultadoRequestDto dto) {
        return toRequestEntity(dto);
    }

    @Override
    default List<SolNImplantacionResultadoEty> toEntityList(List<SolNImplantacionResultadoRequestDto> dtos) {
        return dtos == null ? List.of() : dtos.stream().map(this::toRequestEntity).toList();
    }
}
