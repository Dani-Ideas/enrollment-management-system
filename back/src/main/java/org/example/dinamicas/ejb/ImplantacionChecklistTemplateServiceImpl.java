package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateFilaDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateRequestDto;
import org.example.dinamicas.mapper.ImplantacionChecklistTemplateMapper;
import org.example.dinamicas.model.ImplantacionChecklistTemplateEty;
import org.example.dinamicas.repository.ImplantacionChecklistTemplateRepository;
import org.example.dinamicas.service.ImplantacionChecklistTemplateService;
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.example.estaticos.service.ReadOnlyCatalogService;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// 📋 PLANTILLAS DE CHECKLIST -- Agrupa por ETAPA y asigna el orden.

@Stateless
public class ImplantacionChecklistTemplateServiceImpl implements ImplantacionChecklistTemplateService {
    @Inject
    private ImplantacionChecklistTemplateRepository implantacionChecklistTemplateRepository;
    @Inject
    private ImplantacionChecklistTemplateMapper implantacionChecklistTemplateMapper;
    @Inject
    private ReadOnlyCatalogService readOnlyCatalogService;

    @Override
    public List<ImplantacionChecklistTemplateDto> listar() {
        Map<Long, List<ImplantacionChecklistTemplateEty>> porEtapa = new LinkedHashMap<>();
        for (ImplantacionChecklistTemplateEty fila : implantacionChecklistTemplateRepository.listarOrdenado()) {
            porEtapa.computeIfAbsent(fila.getEtapaImplantacion().getId(), e -> new ArrayList<>()).add(fila);
        }

        List<ImplantacionChecklistTemplateDto> plantillas = new ArrayList<>();
        porEtapa.values().forEach(filas -> plantillas.add(aDto(filas)));
        return plantillas;
    }

    @Override
    public ImplantacionChecklistTemplateFilaDto buscar(Long id) {
        return implantacionChecklistTemplateRepository.findById(id)
                .map(implantacionChecklistTemplateMapper::toDto)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la fila de plantilla " + id));
    }

    @Override
    public ImplantacionChecklistTemplateDto buscarPorEtapa(Long idEtapaImplantacion) {
        return aDto(obtenerPorEtapa(idEtapaImplantacion));
    }

    /**
     * 📋 Agrega filas a la plantilla de una etapa. NO reemplaza las que ya estaban: se
     * suman al final, continuando el ORDEN. Reemplazar obligaria a borrar, y una plantilla
     * es un bien compartido -- la siguiente persona que guarda no deberia poder tirar abajo
     * lo que cargo otra.
     */
    @Override
    public ImplantacionChecklistTemplateDto crear(ImplantacionChecklistTemplateRequestDto dto) {
        CatEtapaImplantacionEty etapa =
                readOnlyCatalogService.getEtapaImplantacionEty(dto.idEtapaImplantacion());

        // Desde donde sigue el ORDEN. La etapa puede no tener ninguna fila todavia, y
        // entonces arranca en 0.
        List<ImplantacionChecklistTemplateEty> existentes =
                implantacionChecklistTemplateRepository.findByEtapa(etapa.getId());
        int siguiente = existentes.isEmpty()
                ? 0
                : existentes.get(existentes.size() - 1).getOrden() + 1;

        List<ImplantacionChecklistTemplateEty> nuevas = new ArrayList<>();
        List<ImplantacionChecklistTemplateFilaRequestDto> filas = dto.filas();
        for (int i = 0; i < filas.size(); i++) {
            ImplantacionChecklistTemplateEty fila = implantacionChecklistTemplateMapper.toEntity(filas.get(i));
            fila.setEtapaImplantacion(etapa);
            fila.setOrden(siguiente + i);
            nuevas.add(fila);
        }

        implantacionChecklistTemplateRepository.insertAll(nuevas);
        return aDto(obtenerPorEtapa(etapa.getId()));
    }

    @Override
    public void eliminar(Long id) {
        ImplantacionChecklistTemplateEty fila = implantacionChecklistTemplateRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la fila de plantilla " + id));
        implantacionChecklistTemplateRepository.delete(fila);
    }

    private List<ImplantacionChecklistTemplateEty> obtenerPorEtapa(Long idEtapaImplantacion) {
        List<ImplantacionChecklistTemplateEty> filas =
                implantacionChecklistTemplateRepository.findByEtapa(idEtapaImplantacion);
        if (filas.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "La etapa " + idEtapaImplantacion + " no tiene plantilla de checklist");
        }
        return filas;
    }

    private ImplantacionChecklistTemplateDto aDto(List<ImplantacionChecklistTemplateEty> filas) {
        CatEtapaImplantacionEty etapa = filas.get(0).getEtapaImplantacion();
        return new ImplantacionChecklistTemplateDto(
                etapa.getId(),
                etapa.getNombre(),
                implantacionChecklistTemplateMapper.toDtoList(filas));
    }
}
