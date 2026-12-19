package org.example.dinamicas.mapper;

import org.example.dinamicas.dto.SolNImplantacionDto;
import org.example.dinamicas.dto.SolNImplantacionRequestDto;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.estaticos.mapper.MiniFormAmbMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.example.estaticos.mapper.MiniFormRespMapper;
import org.example.estaticos.mapper.MiniFormSisMapper;
import org.example.comun.RequestResponseMapper;
import org.mapstruct.InheritConfiguration;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {MiniFormEstMapper.class,
                MiniFormSisMapper.class,
                MiniFormRespMapper.class,
                MiniFormAmbMapper.class})
public interface SolNImplantacionMapper extends RequestResponseMapper<SolNImplantacionEty, SolNImplantacionRequestDto, SolNImplantacionDto> {
    @Override
    @Mapping(target = "idImplantacion", source = "id")
    @Mapping(target = "fechaImplantacionPlaneada", source = "fechaImplantacionPlanteada")
    SolNImplantacionDto toDto(SolNImplantacionEty entidad);

    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "estado", ignore = true)
    @Mapping(target = "sistema", ignore = true)
    @Mapping(target = "responsableProyecto", ignore = true)
    @Mapping(target = "responsableDesarrollo", ignore = true)
    @Mapping(target = "responsableImplantacion", ignore = true)
    @Mapping(target = "ambiente", ignore = true)
    @Mapping(target = "fechaImplantacionPlanteada", source = "fechaImplantacionPlaneada")
    @Mapping(target = "componentes", ignore = true)
    @Mapping(target = "checklist", ignore = true)
    @Mapping(target = "pruebas", ignore = true)
    @Mapping(target = "documento", ignore = true)
    @Mapping(target = "avisoVersiones", ignore = true)
    @Mapping(target = "voBo", ignore = true)
    SolNImplantacionEty toEntity(SolNImplantacionRequestDto dto);

    @InheritConfiguration(name = "toEntity")
    void actualizarDesde(@MappingTarget SolNImplantacionEty entidad, SolNImplantacionRequestDto dto);
}
