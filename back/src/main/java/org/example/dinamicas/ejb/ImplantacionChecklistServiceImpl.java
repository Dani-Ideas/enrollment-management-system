package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;
import org.example.dinamicas.mapper.ImplantacionChecklistMapper;
import org.example.dinamicas.model.ImplantacionChecklistEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionChecklistRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionChecklistService;
import org.example.estaticos.repository.CatEtapaImplantacionRepository;
import org.example.estaticos.repository.MiniFormEstRepository;
import org.example.estaticos.repository.MiniFormRespRepository;

import java.util.List;

@Stateless
public class ImplantacionChecklistServiceImpl implements ImplantacionChecklistService {
    @Inject
    private ImplantacionChecklistRepository implantacionChecklistRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionChecklistMapper implantacionChecklistMapper;
    @Inject
    private ImplantacionVoBoRecalculador voBoRecalculador;
    @Inject
    private CatEtapaImplantacionRepository catEtapaImplantacionRepository;
    @Inject
    private MiniFormEstRepository miniFormEstRepository;
    @Inject
    private MiniFormRespRepository miniFormRespRepository;

    @Override
    public ImplantacionChecklistDto buscarPorId(Long id) {
        return implantacionChecklistMapper.toDto(obtener(id));
    }

    @Override
    public ImplantacionChecklistDto crear(ImplantacionChecklistRequestDto dto) {
        Long solicitudId = dto.idImplantacion();
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionChecklistEty nuevo = implantacionChecklistMapper.toEntity(dto);
        nuevo.setSolicitud(solicitud);
        asignarCatalogos(nuevo, dto);
        ImplantacionChecklistEty creado = implantacionChecklistRepository.insert(nuevo);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionChecklistMapper.toDto(creado);
    }

    @Override
    public ImplantacionChecklistDto actualizar(Long id, ImplantacionChecklistRequestDto dto) {
        ImplantacionChecklistEty existente = obtener(id);
        implantacionChecklistMapper.actualizarDesde(existente, dto);
        asignarCatalogos(existente, dto);
        ImplantacionChecklistEty actualizado = implantacionChecklistRepository.update(existente);
        voBoRecalculador.recalcular(existente.getSolicitud().getId());
        return implantacionChecklistMapper.toDto(actualizado);
    }
    @Override
    public List<ImplantacionChecklistDto> listarPorSolicitud(Long solicitudId) {
        return implantacionChecklistMapper.toDtoList(
                implantacionChecklistRepository.findBySolicitudId(solicitudId));
    }
    private void asignarCatalogos(ImplantacionChecklistEty entidad, ImplantacionChecklistRequestDto dto) {
        Long etapaId = dto.idEtapaImplantacion().id();
        entidad.setEtapa(catEtapaImplantacionRepository.findById(etapaId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la etapa " + etapaId)));

        Long estadoId = dto.idEstado().idEstado();
        entidad.setEstado(miniFormEstRepository.findById(estadoId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el estado " + estadoId)));

        Long responsableId = dto.idResponsable().idResponsable();
        entidad.setResponsable(miniFormRespRepository.findById(responsableId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el responsable " + responsableId)));
    }

    private ImplantacionChecklistEty obtener(Long id) {
        return implantacionChecklistRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el checklist " + id));
    }
}
