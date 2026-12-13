package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionDocumentoDto;
import org.example.dinamicas.dto.ImplantacionDocumentoRequestDto;

public interface ImplantacionDocumentoService {
    ImplantacionDocumentoDto buscarPorSolicitud(Long solicitudId);

    ImplantacionDocumentoDto guardar(Long solicitudId, ImplantacionDocumentoRequestDto dto);
}
