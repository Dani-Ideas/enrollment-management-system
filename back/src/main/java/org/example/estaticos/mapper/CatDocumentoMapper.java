package org.example.estaticos.mapper;

import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.model.CatDocumentoEty;
import org.example.estaticos.repository.CatDocumentoRepository;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

import java.util.List;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
@Mapper(componentModel = MappingConstants.ComponentModel.CDI)
public abstract class CatDocumentoMapper {
    @Inject
    private CatDocumentoRepository catDocumentoRepository;

    public abstract CatDocumentoDto toDto(CatDocumentoEty documento);

    public abstract List<CatDocumentoDto> toDto(List<CatDocumentoEty> documentos);

    public CatDocumentoEty desdeId(Long id) {
        if (id == null) {
            return null;
        }
        return catDocumentoRepository.findById(id)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el documento de catálogo " + id));
    }
}
