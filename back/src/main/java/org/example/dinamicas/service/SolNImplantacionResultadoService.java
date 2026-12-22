package org.example.dinamicas.service;

import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;

import java.util.List;

/**
 * 🪓 Nombres tomados del contrato de proyectoDebut tal cual. Alla el tipo de la PK es Integer y
 * aca es Long porque la columna ya esta creada como BIGINT y create-or-extend-tables no
 * cambia tipos; es la unica diferencia de firma.
 */
public interface SolNImplantacionResultadoService {
    List<SolNImplantacionResultadoDto> consultaImplResultadosPorId(Long id);

    /** Mueve el estado vigente de la solicitud y deja la fila en el historial. */
    SolNImplantacionResultadoDto crearImplResultados(SolNImplantacionResultadoRequestDto dto);

    SolNImplantacionResultadoDto actualizarImplResultadosPorId(Long id, SolNImplantacionResultadoRequestDto dto);
}
