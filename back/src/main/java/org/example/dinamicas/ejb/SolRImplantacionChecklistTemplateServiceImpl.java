package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateAgrupadaDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateFilaRequestDto;
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateRequestDto;
import org.example.dinamicas.mapper.SolRImplantacionChecklistTemplateMapper;
import org.example.dinamicas.model.SolRImplantacionChecklistTemplateEty;
import org.example.dinamicas.model.SolRImplantacionChecklistTemplateIdEty;
import org.example.dinamicas.repository.SolRImplantacionChecklistTemplateRepository;
import org.example.dinamicas.service.SolRImplantacionChecklistTemplateService;
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.example.estaticos.service.ReadOnlyCatalogService;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// 📋 PLANTILLAS DE CHECKLIST -- Agrupa por ETAPA y asigna el orden.

@Stateless
public class SolRImplantacionChecklistTemplateServiceImpl implements SolRImplantacionChecklistTemplateService {
    @Inject
    private SolRImplantacionChecklistTemplateRepository solRImplantacionChecklistTemplateRepository;
    @Inject
    private SolRImplantacionChecklistTemplateMapper solRImplantacionChecklistTemplateMapper;
    @Inject
    private ReadOnlyCatalogService readOnlyCatalogService;

    @Override
    public List<SolRImplantacionChecklistTemplateAgrupadaDto> listarTodos() {
        Map<Long, List<SolRImplantacionChecklistTemplateEty>> porEtapa = new LinkedHashMap<>();
        for (SolRImplantacionChecklistTemplateEty fila : solRImplantacionChecklistTemplateRepository.listarOrdenado()) {
            porEtapa.computeIfAbsent(fila.getIdEtapaImplantacion().getId(), e -> new ArrayList<>()).add(fila);
        }

        List<SolRImplantacionChecklistTemplateAgrupadaDto> plantillas = new ArrayList<>();
        porEtapa.values().forEach(filas -> plantillas.add(aDto(filas)));
        return plantillas;
    }

    // 🔑 La PK entera: con @EmbeddedId, findById() recibe UN objeto y no hace falta consulta
    // propia. Es la firma del servicio real.
    @Override
    public SolRImplantacionChecklistTemplateDto obtenerPorId(Integer id, Integer orden) {
        return solRImplantacionChecklistTemplateRepository
                .findById(new SolRImplantacionChecklistTemplateIdEty(id, orden))
                .map(solRImplantacionChecklistTemplateMapper::toDto)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe la fila de plantilla " + id + " con orden " + orden));
    }

    // Las filas que comparten un id, ordenadas. Lista vacia si no hay ninguna: una plantilla
    // sin filas no es un error, es que todavia no se cargo.
    @Override
    public List<SolRImplantacionChecklistTemplateDto> listarPorTemplate(Integer id) {
        return solRImplantacionChecklistTemplateMapper.toDtoList(
                solRImplantacionChecklistTemplateRepository.findByChecklistId(id));
    }

    @Override
    public SolRImplantacionChecklistTemplateAgrupadaDto buscarPorEtapa(Long idEtapaImplantacion) {
        return aDto(obtenerPorEtapa(idEtapaImplantacion));
    }

    /**
     * 📋 Agrega filas a la plantilla de una etapa. NO reemplaza las que ya estaban: se
     * suman al final, continuando el ORDEN. Reemplazar obligaria a borrar, y una plantilla
     * es un bien compartido -- la siguiente persona que guarda no deberia poder tirar abajo
     * lo que cargo otra.
     */
    @Override
    public SolRImplantacionChecklistTemplateAgrupadaDto crear(SolRImplantacionChecklistTemplateRequestDto dto) {
        CatEtapaImplantacionEty etapa =
                readOnlyCatalogService.getEtapaImplantacionEty(dto.idEtapaImplantacion());

        // Desde donde sigue el ORDEN. Si la etapa no tiene ninguna fila el maximo es -1, asi
        // que la primera arranca en 0.
        int siguiente = solRImplantacionChecklistTemplateRepository.maximoOrdenDeEtapa(etapa.getId()) + 1;

        List<SolRImplantacionChecklistTemplateEty> nuevas = new ArrayList<>();
        List<SolRImplantacionChecklistTemplateFilaRequestDto> filas = dto.filas();
        for (int i = 0; i < filas.size(); i++) {
            SolRImplantacionChecklistTemplateEty fila = solRImplantacionChecklistTemplateMapper.toEntity(filas.get(i));
            // El id queda en null a proposito: lo pone la secuencia. El orden es la posicion.
            fila.setId(new SolRImplantacionChecklistTemplateIdEty(null, siguiente + i));
            fila.setIdEtapaImplantacion(etapa);
            // La columna comentario es NOT NULL pero la validacion no lo exige, asi que un
            // comentario ausente tiene que entrar como cadena vacia y no como null.
            if (fila.getComentario() == null) {
                fila.setComentario("");
            }
            nuevas.add(fila);
        }

        solRImplantacionChecklistTemplateRepository.insertAll(nuevas);
        return aDto(obtenerPorEtapa(etapa.getId()));
    }

    @Override
    public void eliminar(Integer id, Integer orden) {
        SolRImplantacionChecklistTemplateEty fila =
                solRImplantacionChecklistTemplateRepository
                        .findById(new SolRImplantacionChecklistTemplateIdEty(id, orden))
                        .orElseThrow(() -> new RecursoNoEncontradoException(
                                "No existe la fila de plantilla " + id + " con orden " + orden));
        solRImplantacionChecklistTemplateRepository.delete(fila);
    }

    private List<SolRImplantacionChecklistTemplateEty> obtenerPorEtapa(Long idEtapaImplantacion) {
        List<SolRImplantacionChecklistTemplateEty> filas =
                solRImplantacionChecklistTemplateRepository.findByEtapa(idEtapaImplantacion);
        if (filas.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "La etapa " + idEtapaImplantacion + " no tiene plantilla de checklist");
        }
        return filas;
    }

    private SolRImplantacionChecklistTemplateAgrupadaDto aDto(List<SolRImplantacionChecklistTemplateEty> filas) {
        CatEtapaImplantacionEty etapa = filas.get(0).getIdEtapaImplantacion();
        return new SolRImplantacionChecklistTemplateAgrupadaDto(
                etapa.getId(),
                etapa.getNombre(),
                solRImplantacionChecklistTemplateMapper.toDtoList(filas));
    }
}
