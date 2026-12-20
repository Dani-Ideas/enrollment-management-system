package org.example.dinamicas.service;

import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;

import java.util.List;

public interface SolNImplantacionResultadoService {
    List<SolNImplantacionResultadoDto> listarPorSolicitud(Long solicitudId);

    /** Mueve el estado vigente de la solicitud y deja la fila en el historial. */
    SolNImplantacionResultadoDto registrar(SolNImplantacionResultadoRequestDto dto);

    SolNImplantacionResultadoDto actualizarComentario(Long id, SolNImplantacionResultadoRequestDto dto);
}
