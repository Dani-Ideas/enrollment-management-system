package org.example.dinamicas.mapper;

import org.example.comun.RequestResponseMapper;
import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.estaticos.mapper.CatTipoPruebaMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI,
        uses = {MiniFormEstMapper.class, CatTipoPruebaMapper.class,
                SolNImplantacionMapper.class})
public interface ImplantacionPruebaMapper extends RequestResponseMapper<ImplantacionPruebaEty, ImplantacionPruebaRequestDto, ImplantacionPruebaDto> {
    @Override
    // Los tres nombres del contrato: `implantacion` (objeto entero), `prueba`, `estado`.
    // `estado` ya coincide con el campo de la entidad, asi que no necesita @Mapping.
    @Mapping(target = "implantacion", source = "solicitud")
    @Mapping(target = "prueba", source = "tipoPrueba")
    ImplantacionPruebaDto toDto(ImplantacionPruebaEty entidad);

    @Override
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "tipoPrueba", source = "idTipoPrueba")
    @Mapping(target = "estado", source = "idEstado")
    ImplantacionPruebaEty toEntity(ImplantacionPruebaRequestDto dto);

    // ❗ ACA HABIA un desdeFila(ImplantacionPruebaFilaRequestDto), la fila del envio
    //    agregado sin ID_IMPLANTACION. Se fue con el agregado: hoy alcanza con toEntity().

    /**
     * ❗ NO hereda la configuracion de toEntity(), a diferencia del resto de los mappers.
     *    Es deliberado: `solicitud` y `tipoPrueba` son LA CLAVE PRIMARIA de la fila, y un
     *    UPDATE no puede tocarlas. Si se mapearan, actualizar una fila con otro tipo de
     *    prueba intentaria cambiarle la identidad a una fila existente, que es justo lo que
     *    JPA no permite -- y lo que la pantalla ya impide bloqueando el select. `id`, que es
     *    el @EmbeddedId, se ignora por el mismo motivo: lo arma @MapsId desde las relaciones.
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "solicitud", ignore = true)
    @Mapping(target = "tipoPrueba", ignore = true)
    @Mapping(target = "estado", source = "idEstado")
    void actualizarDesde(@MappingTarget ImplantacionPruebaEty entidad, ImplantacionPruebaRequestDto dto);
}
