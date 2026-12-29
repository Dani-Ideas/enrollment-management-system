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

    @Override
    public ImplantacionDocumentoDto buscarPorSolicitud(Long solicitudId) {
        return implantacionDocumentoRepository.findBySolicitudId(solicitudId)
                .map(implantacionDocumentoMapper::toDto)
                .orElse(null);
    }

    // ⚠️ UPSERT, y DIVERGE de proyectoDebut a proposito. Alla este metodo hace orElseThrow
    // porque la fila ya existe: se crea aparte, con la importacion del catalogo o a mano en la
    // base. Aca no la crea NADIE MAS -- la importacion escribe SOL_R_IMPLANTACION_DOCUMENTO,
    // que es otra tabla --, asi que con orElseThrow el primer guardado del paso se caeria
    // siempre. Si algun dia se siembra IMPL_DOCUMENTO al alta de la solicitud, igualar.
    @Override
    public ImplantacionDocumentoDto actualizarSolNImplantacionDocumentoPorImplantacion(
            Long solicitudId, ImplantacionDocumentoRequestDto dto) {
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

        return implantacionDocumentoMapper.toDto(documento);
    }
}
