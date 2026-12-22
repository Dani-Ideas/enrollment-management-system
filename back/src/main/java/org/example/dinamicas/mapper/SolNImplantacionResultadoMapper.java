package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

import java.util.List;

/**
 * 🪓 Slice de resultado.
 *
 * ❗ SOLO EL CAMINO DE SALIDA Y EL ALTA. La actualizacion NO pasa por aca: el ServiceImpl
 *    asigna el comentario a mano. Alla el update hace partialUpdate(original,
 *    toRequestDto(dto)) y, como el request no trae ni estado ni fecha, las dos quedaban en
 *    nulo sobre una fila ya guardada. Un setter no tiene como cometer ese error.
 */
@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SolNImplantacionResultadoMapper
        extends RequestResponseMapper<SolNImplantacionResultadoEty, SolNImplantacionResultadoRequestDto, SolNImplantacionResultadoDto> {

    @Override
    @Mapping(target = "idImplantacion", source = "solicitud.id")
    SolNImplantacionResultadoDto toDto(SolNImplantacionResultadoEty entidad);

    /**
     * El nombre de proyectoDebut. Solo pasa el comentario: la solicitud, el nombre del estado
     * y la fecha los pone el ServiceImpl, los dos primeros desde el repositorio y el tercero
     * desde el reloj.
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "estado", ignore = true)
    @Mapping(target = "fechaRegistro", ignore = true)
    SolNImplantacionResultadoEty toRequestEntity(SolNImplantacionResultadoRequestDto dto);

    /**
     * Los dos los exige RequestResponseMapper y los dos delegan: si se dejan abstractos,
     * MapStruct ve toEntity y toRequestEntity como dos candidatos para el mismo mapeo y falla
     * con "Ambiguous mapping methods" al generar toEntityList.
     */
    @Override
    default SolNImplantacionResultadoEty toEntity(SolNImplantacionResultadoRequestDto dto) {
        return toRequestEntity(dto);
    }

    @Override
    default List<SolNImplantacionResultadoEty> toEntityList(List<SolNImplantacionResultadoRequestDto> dtos) {
        return dtos == null ? List.of() : dtos.stream().map(this::toRequestEntity).toList();
    }

    /** Tambien de proyectoDebut, donde alimenta el partialUpdate. Aca no lo llama nadie. */
    SolNImplantacionResultadoDto toRequestDto(SolNImplantacionResultadoRequestDto dto);
}
