package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;
import org.example.dinamicas.model.ImplantacionChecklistEty;
import org.example.estaticos.mapper.CatEtapaImplantacionMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.example.estaticos.mapper.MiniFormRespMapper;
import org.mapstruct.InheritConfiguration;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {MiniFormEstMapper.class, MiniFormRespMapper.class, CatEtapaImplantacionMapper.class,
                SolNImplantacionMapper.class})
public interface ImplantacionChecklistMapper extends RequestResponseMapper<ImplantacionChecklistEty, ImplantacionChecklistRequestDto, ImplantacionChecklistDto> {
    // ⭐ SIN @Mapping: la entidad y el DTO llaman igual a los cuatro campos, asi que
    //    MapStruct los empareja solo y resuelve cada uno con el mapper de `uses`.
    @Override
    ImplantacionChecklistDto toDto(ImplantacionChecklistEty entidad);

    // ❗ LOS CINCO IGNORE SON EL CORAZON DE ESTO, NO SE SACAN.
    //    Sin ellos MapStruct empareja por nombre y, como tiene los mappers de catalogo en
    //    `uses`, arma un CatEtapaImplantacionEty/MiniFormEstEty/MiniFormRespEty NUEVO a
    //    partir del DTO: una entidad suelta, que el proveedor no administra. Las FK las pone
    //    asignarCatalogos() con filas que existen de verdad.
    //    El `id` se ignora porque el request ahora lo lleva (es el de la fila, para el PUT):
    //    sin el ignore, un POST con id adentro escribiria la PK a mano.
    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "idImplantacion", ignore = true)
    @Mapping(target = "idEtapaImplantacion", ignore = true)
    @Mapping(target = "idEstado", ignore = true)
    @Mapping(target = "idResponsable", ignore = true)
    ImplantacionChecklistEty toEntity(ImplantacionChecklistRequestDto dto);

    @InheritConfiguration(name = "toEntity")
    void actualizarDesde(@MappingTarget ImplantacionChecklistEty entidad, ImplantacionChecklistRequestDto dto);
}
