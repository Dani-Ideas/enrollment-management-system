package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;

import java.util.List;

public interface ImplantacionPruebaService {
    ImplantacionPruebaDto buscarPorId(Long id);
    ImplantacionPruebaDto crear(ImplantacionPruebaRequestDto dto);
    ImplantacionPruebaDto actualizar(Long id, ImplantacionPruebaRequestDto dto);
    void eliminar(Long id);

    // ⭐ Ver listarPorSolicitud() del checklist: lo mismo para IMPL_PRUEBAS.
    List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId);

    // ❗ ACA HABIA crearTodas() y reemplazarTodas() para el envio agregado, y con ellos la
    //    validacion del UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA) sobre el lote entero. Se
    //    sacaron junto con el agregado. El UNIQUE lo sigue cuidando la base, y el front
    //    avisa antes de mandar con tiposPruebaRepetidos().
}
