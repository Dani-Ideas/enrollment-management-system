package org.example.estaticos.mapper;

import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.dto.CatTipoArquitecturaDto;
import org.example.estaticos.model.CatTipoArquitecturaEty;
import org.example.estaticos.repository.CatTipoArquitecturaRepository;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

// 📋 PLANTILLAS DE CHECKLIST -- desdeId() resuelve la FK y tira 422 si no existe.

@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public abstract class CatTipoArquitecturaMapper {
    @Inject
    private CatTipoArquitecturaRepository catTipoArquitecturaRepository;

    public abstract CatTipoArquitecturaDto toDto(CatTipoArquitecturaEty tipoArquitectura);

    public CatTipoArquitecturaEty desdeId(Long id) {
        if (id == null) {
            return null;
        }
        return catTipoArquitecturaRepository.findById(id)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el tipo de arquitectura " + id));
    }
}
