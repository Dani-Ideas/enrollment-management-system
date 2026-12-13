package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionVoBoDto;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;

public interface ImplantacionVoBoService {
    ImplantacionVoBoDto buscarPorSolicitud(Long solicitudId);

    ImplantacionVoBoDto guardar(Long solicitudId, ImplantacionVoBoRequestDto dto);
}
