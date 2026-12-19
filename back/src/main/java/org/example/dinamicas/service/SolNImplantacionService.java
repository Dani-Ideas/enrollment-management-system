package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionConComponentesDto;
import org.example.dinamicas.dto.ImplantacionConComponentesRequestDto;
import org.example.dinamicas.dto.ImplantacionVerificacionDto;
import org.example.dinamicas.dto.SolNImplantacionDto;

import java.util.List;

public interface SolNImplantacionService {
    List<SolNImplantacionDto> listar();

    SolNImplantacionDto buscarPorId(Long id);

    ImplantacionConComponentesDto buscarConComponentes(Long id);

    ImplantacionConComponentesDto crear(ImplantacionConComponentesRequestDto dto);
    ImplantacionConComponentesDto actualizar(Long id, ImplantacionConComponentesRequestDto dto);

    ImplantacionVerificacionDto consultar(Long solicitudId);
}
