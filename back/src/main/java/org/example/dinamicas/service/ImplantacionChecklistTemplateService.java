package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateRequestDto;

import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Contrato del service.

public interface ImplantacionChecklistTemplateService {
    List<ImplantacionChecklistTemplateDto> listar();
    ImplantacionChecklistTemplateDto buscar(Long tipoArquitecturaId, String nombre);
    ImplantacionChecklistTemplateDto crear(ImplantacionChecklistTemplateRequestDto dto);
    void eliminar(Long tipoArquitecturaId, String nombre);
}
