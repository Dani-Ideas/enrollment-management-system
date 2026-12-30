package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateFilaDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateRequestDto;

import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Contrato del service.
//
// buscar(id) devuelve UNA FILA porque asi es el endpoint real
// (fetchSolNImplChecklistTemplPorId -> GET /solicitudesImplChecklistTemplates/{id}).
// buscarPorEtapa() es el agregado que necesita la pantalla y no existe alla.

public interface ImplantacionChecklistTemplateService {
    List<ImplantacionChecklistTemplateDto> listar();

    ImplantacionChecklistTemplateFilaDto buscar(Long id);

    ImplantacionChecklistTemplateDto buscarPorEtapa(Long idEtapaImplantacion);

    ImplantacionChecklistTemplateDto crear(ImplantacionChecklistTemplateRequestDto dto);

    void eliminar(Long id);
}
