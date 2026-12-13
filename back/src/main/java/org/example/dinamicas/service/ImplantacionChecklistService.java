package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;

public interface ImplantacionChecklistService {
    ImplantacionChecklistDto buscarPorId(Long id);
    ImplantacionChecklistDto crear(ImplantacionChecklistRequestDto dto);
    ImplantacionChecklistDto actualizar(Long id, ImplantacionChecklistRequestDto dto);
    void eliminar(Long id);
}
