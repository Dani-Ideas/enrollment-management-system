package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionDocumentoDto;
import org.example.dinamicas.dto.ImplantacionDocumentoRequestDto;

public interface ImplantacionDocumentoService {
    ImplantacionDocumentoDto buscarPorSolicitud(Long solicitudId);

    // ⭐ El nombre y la firma son los de proyectoDebut. El id es el de la SOLICITUD:
    // IMPL_DOCUMENTO comparte su PK con SOL_N_IMPLANTACION, asi que son el mismo numero.
    ImplantacionDocumentoDto actualizarSolNImplantacionDocumentoPorImplantacion(
            Long solicitudId, ImplantacionDocumentoRequestDto dto);
}
