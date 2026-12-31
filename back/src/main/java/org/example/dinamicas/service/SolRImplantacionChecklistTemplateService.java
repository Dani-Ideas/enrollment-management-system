package org.example.dinamicas.service;

import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateAgrupadaDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateRequestDto;

import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Contrato del service.
//
// buscar(id) devuelve UNA FILA porque asi es el endpoint real
// (fetchSolNImplChecklistTemplPorId -> GET /solicitudesImplChecklistTemplates/{id}).
// buscarPorEtapa() es el agregado que necesita la pantalla y no existe alla.

public interface SolRImplantacionChecklistTemplateService {
    List<SolRImplantacionChecklistTemplateAgrupadaDto> listar();

    SolRImplantacionChecklistTemplateDto buscar(Integer id);

    SolRImplantacionChecklistTemplateAgrupadaDto buscarPorEtapa(Long idEtapaImplantacion);

    SolRImplantacionChecklistTemplateAgrupadaDto crear(SolRImplantacionChecklistTemplateRequestDto dto);

    void eliminar(Integer id);
}
