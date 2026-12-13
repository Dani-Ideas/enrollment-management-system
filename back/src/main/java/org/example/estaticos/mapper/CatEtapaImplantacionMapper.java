package org.example.estaticos.mapper;

import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.example.estaticos.repository.CatEtapaImplantacionRepository;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public abstract class CatEtapaImplantacionMapper {
    @Inject
    private CatEtapaImplantacionRepository catEtapaImplantacionRepository;

    public abstract CatEtapaImplantacionDto toDto(CatEtapaImplantacionEty etapa);

    public CatEtapaImplantacionEty desdeId(Long id) {
        if (id == null) {
            return null;
        }
        return catEtapaImplantacionRepository.findById(id)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la etapa de implantación " + id));
    }
}
