package org.example.dinamicas.service;

import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateAgrupadaDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateRequestDto;

import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Contrato del service.
//
// obtenerPorId(id, orden) usa la PK COMPLETA, como el servicio real. listarPorTemplate(id)
// trae las filas que comparten ese id. Los nombres son los de alla.
// (fetchSolNImplChecklistTemplPorId -> GET /solicitudesImplChecklistTemplates/{id}).
// buscarPorEtapa() es el agregado que necesita la pantalla y no existe alla.

public interface SolRImplantacionChecklistTemplateService {
    List<SolRImplantacionChecklistTemplateAgrupadaDto> listarTodos();

    SolRImplantacionChecklistTemplateDto obtenerPorId(Integer id, Integer orden);

    List<SolRImplantacionChecklistTemplateDto> listarPorTemplate(Integer id);

    SolRImplantacionChecklistTemplateAgrupadaDto buscarPorEtapa(Long idEtapaImplantacion);

    SolRImplantacionChecklistTemplateAgrupadaDto crear(SolRImplantacionChecklistTemplateRequestDto dto);

    void eliminar(Integer id, Integer orden);
}
