package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionAvisoVersionDto;
import org.example.dinamicas.dto.ImplantacionAvisoVersionRequestDto;

public interface ImplantacionAvisoVersionService {
    ImplantacionAvisoVersionDto buscarPorSolicitud(Long solicitudId);

    ImplantacionAvisoVersionDto guardar(Long solicitudId, ImplantacionAvisoVersionRequestDto dto);
}
