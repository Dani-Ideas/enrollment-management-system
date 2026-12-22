package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

import java.util.List;

/**
 * ❗ `nullValuePropertyMappingStrategy = IGNORE` es la correccion del bug de la actualizacion
 *    parcial: sin el, un campo nulo del request PISA el valor del original. Alla el update
 *    hace partialUpdate(original, toRequestDto(dto)), y como el request no trae ni estado ni
 *    fecha, los dos quedaban en nulo sobre una fila que ya estaba guardada.
 */
@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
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

    /** Tambien de proyectoDebut, donde alimenta el partialUpdate. Ver actualizarDesde. */
    SolNImplantacionResultadoDto toRequestDto(SolNImplantacionResultadoRequestDto dto);

    /**
     * Reemplaza al partialUpdate de alla y solo deja pasar el comentario. `estado` y
     * `fechaRegistro` quedan ignorados a proposito: la fila es constancia de algo que ya
     * paso, y reescribirla dejaria el historial mintiendo.
     */
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "estado", ignore = true)
    @Mapping(target = "fechaRegistro", ignore = true)
    void actualizarDesde(@MappingTarget SolNImplantacionResultadoEty entidad,
                         SolNImplantacionResultadoRequestDto dto);
}
