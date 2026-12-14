package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;

import java.util.List;

public interface ImplantacionPruebaService {
    ImplantacionPruebaDto buscarPorId(Long id);
    ImplantacionPruebaDto crear(ImplantacionPruebaRequestDto dto);
    ImplantacionPruebaDto actualizar(Long id, ImplantacionPruebaRequestDto dto);
    void eliminar(Long id);

    // ⭐ Alta en lote para el envio agregado. Ver crearTodas() del checklist. Aca ademas
    // vive la regla del UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA), que antes cuidaba el front.
    List<ImplantacionPruebaDto> crearTodas(Long solicitudId, List<ImplantacionPruebaFilaRequestDto> filas);

    // ⭐ Ver listarPorSolicitud()/reemplazarTodas() del checklist: lo mismo para IMPL_PRUEBAS.
    List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId);

    List<ImplantacionPruebaDto> reemplazarTodas(Long solicitudId, List<ImplantacionPruebaFilaRequestDto> filas);
}
