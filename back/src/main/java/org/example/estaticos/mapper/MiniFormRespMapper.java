package org.example.estaticos.mapper;

import jakarta.inject.Inject;
import org.example.estaticos.dto.MiniFormRespDto;
import org.example.estaticos.repository.MiniFormRespRepository;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.model.MiniFormRespEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public abstract class MiniFormRespMapper {
    @Inject
    private MiniFormRespRepository miniFormRespRepository;

    @Mapping(target = "idResponsable", source = "id")
    public abstract MiniFormRespDto toDto(MiniFormRespEty responsable);

    public MiniFormRespEty desdeId(Long id) {
        if (id == null) {
            return null;
        }
        return miniFormRespRepository.findById(id)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el responsable " + id));
    }
}
