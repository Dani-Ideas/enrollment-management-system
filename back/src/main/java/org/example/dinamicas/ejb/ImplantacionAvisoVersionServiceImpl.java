package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.dinamicas.dto.ImplantacionAvisoVersionDto;
import org.example.dinamicas.dto.ImplantacionAvisoVersionRequestDto;
import org.example.dinamicas.mapper.ImplantacionAvisoVersionMapper;
import org.example.dinamicas.model.ImplantacionAvisoVersionEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionAvisoVersionRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionAvisoVersionService;

@Stateless
public class ImplantacionAvisoVersionServiceImpl implements ImplantacionAvisoVersionService {
    @Inject
    private ImplantacionAvisoVersionRepository implantacionAvisoVersionRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionAvisoVersionMapper implantacionAvisoVersionMapper;

    @Override
    public ImplantacionAvisoVersionDto buscarPorSolicitud(Long solicitudId) {
        return implantacionAvisoVersionRepository.findBySolicitudId(solicitudId)
                .map(implantacionAvisoVersionMapper::toDto)
                .orElse(null);
    }

    @Override
    public ImplantacionAvisoVersionDto guardar(Long solicitudId, ImplantacionAvisoVersionRequestDto dto) {
        ImplantacionAvisoVersionEty existente = implantacionAvisoVersionRepository.findBySolicitudId(solicitudId).orElse(null);

        ImplantacionAvisoVersionEty avisoVersion;
        if (existente == null) {
            SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                    .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
            avisoVersion = implantacionAvisoVersionMapper.toEntity(dto);
            avisoVersion.setSolicitud(solicitud);
            avisoVersion = implantacionAvisoVersionRepository.insert(avisoVersion);
        } else {
            implantacionAvisoVersionMapper.actualizarDesde(existente, dto);
            avisoVersion = implantacionAvisoVersionRepository.update(existente);
        }

        return implantacionAvisoVersionMapper.toDto(avisoVersion);
    }
}
