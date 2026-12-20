package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public interface SolNImplantacionResultadoMapper
        extends RequestResponseMapper<SolNImplantacionResultadoEty, SolNImplantacionResultadoRequestDto, SolNImplantacionResultadoDto> {

    @Override
    @Mapping(target = "idImplantacion", source = "solicitud.id")
    SolNImplantacionResultadoDto toDto(SolNImplantacionResultadoEty entidad);

    // Solo pasa el comentario. La solicitud, el nombre del estado y la fecha los pone el
    // ServiceImpl: el primero y el segundo salen del repositorio, el tercero del reloj.
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "estado", ignore = true)
    @Mapping(target = "fechaRegistro", ignore = true)
    SolNImplantacionResultadoEty toEntity(SolNImplantacionResultadoRequestDto dto);
}
