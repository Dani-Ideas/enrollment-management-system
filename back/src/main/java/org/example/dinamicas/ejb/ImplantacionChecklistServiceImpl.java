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
import org.example.estaticos.service.ReadOnlyCatalogService;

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
    private ReadOnlyCatalogService readOnlyCatalogService;

    @Override
    public ImplantacionChecklistDto consultaImplChecklistPorId(Long id) {
        return implantacionChecklistMapper.toDto(obtener(id));
    }

    @Override
    public ImplantacionChecklistDto crearImplChecklistPorId(ImplantacionChecklistRequestDto dto) {
        Long solicitudId = dto.idImplantacion();
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionChecklistEty nuevo = implantacionChecklistMapper.toEntity(dto);
        nuevo.setIdImplantacion(solicitud);
        asignarCatalogos(nuevo, dto);
        ImplantacionChecklistEty creado = implantacionChecklistRepository.insert(nuevo);
        return implantacionChecklistMapper.toDto(creado);
    }

    @Override
    public ImplantacionChecklistDto actualizarImplChecklistPorId(Long id, ImplantacionChecklistRequestDto dto) {
        ImplantacionChecklistEty existente = obtener(id);
        implantacionChecklistMapper.actualizarDesde(existente, dto);
        asignarCatalogos(existente, dto);
        ImplantacionChecklistEty actualizado = implantacionChecklistRepository.update(existente);
        return implantacionChecklistMapper.toDto(actualizado);
    }
    @Override
    public List<ImplantacionChecklistDto> listarPorSolicitud(Long idImplantacion) {
        return implantacionChecklistMapper.toDtoList(
                implantacionChecklistRepository.findByImplatacionId(idImplantacion));
    }
    private void asignarCatalogos(ImplantacionChecklistEty entidad, ImplantacionChecklistRequestDto dto) {
        entidad.setIdEtapaImplantacion(readOnlyCatalogService.getEtapaImplantacionEty(dto.idEtapaImplantacion().id()));
        entidad.setIdEstado(readOnlyCatalogService.getEstadoEty(dto.idEstado().idEstado()));
        entidad.setIdResponsable(readOnlyCatalogService.getResponsableEty(dto.idResponsable().idResponsable()));
    }

    private ImplantacionChecklistEty obtener(Long id) {
        return implantacionChecklistRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el checklist " + id));
    }
}
