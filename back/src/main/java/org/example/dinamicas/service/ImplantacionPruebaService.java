package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;

public interface ImplantacionPruebaService {
    ImplantacionPruebaDto buscarPorId(Long id);
    ImplantacionPruebaDto crear(ImplantacionPruebaRequestDto dto);
    ImplantacionPruebaDto actualizar(Long id, ImplantacionPruebaRequestDto dto);
    void eliminar(Long id);
}
