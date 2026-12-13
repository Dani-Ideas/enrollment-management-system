package org.example.estaticos.mapper;

import jakarta.inject.Inject;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.repository.MiniFormEstRepository;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.model.MiniFormEstEty;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public abstract class MiniFormEstMapper {
    @Inject
    private MiniFormEstRepository miniFormEstRepository;

    @Mapping(target = "idEstado", source = "id")
    public abstract MiniFormEstDto toDto(MiniFormEstEty estado);

    public MiniFormEstEty desdeId(Long id) {
        if (id == null) {
            return null;
        }
        return miniFormEstRepository.findById(id)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el estado " + id));
    }
}
