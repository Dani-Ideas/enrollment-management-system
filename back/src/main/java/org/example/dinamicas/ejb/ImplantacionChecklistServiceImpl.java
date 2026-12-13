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
        ImplantacionChecklistEty creado = implantacionChecklistRepository.insert(nuevo);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionChecklistMapper.toDto(creado);
    }

    @Override
    public ImplantacionChecklistDto actualizar(Long id, ImplantacionChecklistRequestDto dto) {
        ImplantacionChecklistEty existente = obtener(id);
        implantacionChecklistMapper.actualizarDesde(existente, dto);
        ImplantacionChecklistEty actualizado = implantacionChecklistRepository.update(existente);
        voBoRecalculador.recalcular(existente.getSolicitud().getId());
        return implantacionChecklistMapper.toDto(actualizado);
    }

    @Override
    public void eliminar(Long id) {
        ImplantacionChecklistEty existente = obtener(id);
        Long solicitudId = existente.getSolicitud().getId();
        implantacionChecklistRepository.delete(existente);
        voBoRecalculador.recalcular(solicitudId);
    }

    private ImplantacionChecklistEty obtener(Long id) {
        return implantacionChecklistRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el checklist " + id));
    }
}
