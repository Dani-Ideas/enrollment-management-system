package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReferenciaInvalidaException;
import org.example.dinamicas.dto.ImplantacionVoBoDto;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;
import org.example.dinamicas.mapper.ImplantacionVoBoMapper;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionVoBoRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionVoBoService;

@Stateless
public class ImplantacionVoBoServiceImpl implements ImplantacionVoBoService {
    @Inject
    private ImplantacionVoBoRepository implantacionVoBoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionVoBoMapper implantacionVoBoMapper;

    @Override
    public ImplantacionVoBoDto buscarPorSolicitud(Long solicitudId) {
        return implantacionVoBoRepository.findBySolicitudId(solicitudId)
                .map(implantacionVoBoMapper::toDto)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "La solicitud " + solicitudId + " todavía no tiene Vo.Bo."));
    }

    @Override
    public ImplantacionVoBoDto buscarPorSolicitudONulo(Long solicitudId) {
        return implantacionVoBoRepository.findBySolicitudId(solicitudId)
                .map(implantacionVoBoMapper::toDto)
                .orElse(null);
    }

    @Override
    public ImplantacionVoBoDto guardar(Long solicitudId, ImplantacionVoBoRequestDto dto) {
        return implantacionVoBoRepository.findBySolicitudId(solicitudId)
                .map(existente -> actualizar(existente, dto))
                .orElseGet(() -> insertar(solicitudId, dto));
    }

    private ImplantacionVoBoDto actualizar(ImplantacionVoBoEty existente, ImplantacionVoBoRequestDto dto) {
        implantacionVoBoMapper.actualizarDesde(existente, dto);
        return implantacionVoBoMapper.toDto(implantacionVoBoRepository.update(existente));
    }

    private ImplantacionVoBoDto insertar(Long solicitudId, ImplantacionVoBoRequestDto dto) {
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionVoBoEty nuevo = new ImplantacionVoBoEty();
        nuevo.setSolicitud(solicitud);
        implantacionVoBoMapper.actualizarDesde(nuevo, dto);
        return implantacionVoBoMapper.toDto(implantacionVoBoRepository.insert(nuevo));
    }
}
