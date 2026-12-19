package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReglaDeNegocioException;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateRequestDto;
import org.example.dinamicas.mapper.ImplantacionChecklistTemplateMapper;
import org.example.dinamicas.model.ImplantacionChecklistTemplateEty;
import org.example.dinamicas.repository.ImplantacionChecklistTemplateRepository;
import org.example.dinamicas.service.ImplantacionChecklistTemplateService;
import org.example.estaticos.model.CatTipoArquitecturaEty;
import org.example.estaticos.repository.CatTipoArquitecturaRepository;
import org.example.comun.ReferenciaInvalidaException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// 📋 PLANTILLAS DE CHECKLIST -- Agrupa por (arquitectura, nombre) y asigna el orden.

@Stateless
public class ImplantacionChecklistTemplateServiceImpl implements ImplantacionChecklistTemplateService {
    @Inject
    private ImplantacionChecklistTemplateRepository implantacionChecklistTemplateRepository;
    @Inject
    private ImplantacionChecklistTemplateMapper implantacionChecklistTemplateMapper;
    @Inject
    private CatTipoArquitecturaRepository catTipoArquitecturaRepository;

    @Override
    public List<ImplantacionChecklistTemplateDto> listar() {
        Map<String, List<ImplantacionChecklistTemplateEty>> porPlantilla = new LinkedHashMap<>();
        for (ImplantacionChecklistTemplateEty fila : implantacionChecklistTemplateRepository.listarOrdenado()) {
            String clave = fila.getTipoArquitectura().getId() + "|" + fila.getNombre();
            porPlantilla.computeIfAbsent(clave, c -> new ArrayList<>()).add(fila);
        }

        List<ImplantacionChecklistTemplateDto> plantillas = new ArrayList<>();
        porPlantilla.values().forEach(filas -> plantillas.add(aDto(filas)));
        return plantillas;
    }

    @Override
    public ImplantacionChecklistTemplateDto buscar(Long tipoArquitecturaId, String nombre) {
        return aDto(obtener(tipoArquitecturaId, nombre));
    }

    @Override
    public ImplantacionChecklistTemplateDto crear(ImplantacionChecklistTemplateRequestDto dto) {
        String nombre = dto.nombre().trim();
        if (nombre.isEmpty()) {
            throw new ReglaDeNegocioException("La plantilla necesita un nombre");
        }
        // Por el repositorio y no por el mapper: el mapper transforma, el repositorio consulta.
        CatTipoArquitecturaEty arquitectura = catTipoArquitecturaRepository.findById(dto.tipoArquitectura())
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe el tipo de arquitectura " + dto.tipoArquitectura()));

        if (!implantacionChecklistTemplateRepository.findByNombreYArquitectura(nombre, arquitectura.getId()).isEmpty()) {
            throw new ReglaDeNegocioException(
                    "Ya existe una plantilla llamada " + nombre + " para " + arquitectura.getNombre());
        }

        List<ImplantacionChecklistTemplateEty> nuevas = new ArrayList<>();
        List<ImplantacionChecklistTemplateFilaRequestDto> filas = dto.filas();
        for (int i = 0; i < filas.size(); i++) {
            ImplantacionChecklistTemplateEty fila = implantacionChecklistTemplateMapper.toEntity(filas.get(i));
            fila.setNombre(nombre);
            fila.setTipoArquitectura(arquitectura);
            fila.setOrden(i);
            nuevas.add(fila);
        }

        implantacionChecklistTemplateRepository.insertAll(nuevas);
        return aDto(obtener(arquitectura.getId(), nombre));
    }

    @Override
    public void eliminar(Long tipoArquitecturaId, String nombre) {
        implantacionChecklistTemplateRepository.deleteAll(obtener(tipoArquitecturaId, nombre));
    }

    private List<ImplantacionChecklistTemplateEty> obtener(Long tipoArquitecturaId, String nombre) {
        List<ImplantacionChecklistTemplateEty> filas =
                implantacionChecklistTemplateRepository.findByNombreYArquitectura(nombre, tipoArquitecturaId);
        if (filas.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "No existe la plantilla " + nombre + " para la arquitectura " + tipoArquitecturaId);
        }
        return filas;
    }

    private ImplantacionChecklistTemplateDto aDto(List<ImplantacionChecklistTemplateEty> filas) {
        ImplantacionChecklistTemplateEty primera = filas.get(0);
        return new ImplantacionChecklistTemplateDto(
                primera.getNombre(),
                primera.getTipoArquitectura().getId(),
                primera.getTipoArquitectura().getNombre(),
                implantacionChecklistTemplateMapper.toDtoList(filas));
    }
}
