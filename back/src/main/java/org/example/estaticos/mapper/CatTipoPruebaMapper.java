package org.example.estaticos.mapper;

import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.model.CatTipoPruebaEty;
import org.example.estaticos.repository.CatTipoPruebaRepository;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public abstract class CatTipoPruebaMapper {

    @Inject
    private CatTipoPruebaRepository catTipoPruebaRepository;

    public abstract CatTipoPruebaDto toDto(CatTipoPruebaEty tipoPrueba);

    public CatTipoPruebaEty desdeId(Long id) {
        if (id == null) {
            return null;
        }
        return catTipoPruebaRepository.findById(id)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el tipo de prueba " + id));
    }
}
