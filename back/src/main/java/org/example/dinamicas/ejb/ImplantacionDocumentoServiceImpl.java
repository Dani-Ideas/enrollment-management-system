package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.dinamicas.dto.ImplantacionDocumentoDto;
import org.example.dinamicas.dto.ImplantacionDocumentoRequestDto;
import org.example.dinamicas.mapper.ImplantacionDocumentoMapper;
import org.example.dinamicas.model.ImplantacionDocumentoEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionDocumentoRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionDocumentoService;

@Stateless
public class ImplantacionDocumentoServiceImpl implements ImplantacionDocumentoService {

    @Inject
    private ImplantacionDocumentoRepository implantacionDocumentoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionDocumentoMapper implantacionDocumentoMapper;
    @Inject
    private ImplantacionVoBoRecalculador voBoRecalculador;

    @Override
    public ImplantacionDocumentoDto buscarPorSolicitud(Long solicitudId) {
        return implantacionDocumentoRepository.findBySolicitudId(solicitudId)
                .map(implantacionDocumentoMapper::toDto)
                .orElse(null);
    }

    @Override
    public ImplantacionDocumentoDto guardar(Long solicitudId, ImplantacionDocumentoRequestDto dto) {
        ImplantacionDocumentoEty existente = implantacionDocumentoRepository.findBySolicitudId(solicitudId).orElse(null);
        boolean esNuevo = existente == null;

        ImplantacionDocumentoEty documento;
        if (esNuevo) {
            SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                    .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
            documento = implantacionDocumentoMapper.toEntity(dto);
            documento.setSolicitud(solicitud);
            documento = implantacionDocumentoRepository.insert(documento);
        } else {
            implantacionDocumentoMapper.actualizarDesde(existente, dto);
            documento = implantacionDocumentoRepository.update(existente);
        }

        voBoRecalculador.recalcular(solicitudId);
        return implantacionDocumentoMapper.toDto(documento);
    }
}
