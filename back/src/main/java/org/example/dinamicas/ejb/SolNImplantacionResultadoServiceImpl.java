package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReferenciaInvalidaException;
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.mapper.SolNImplantacionResultadoMapper;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.repository.SolNImplantacionResultadoRepository;
import org.example.dinamicas.service.SolNImplantacionResultadoService;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.repository.MiniFormEstRepository;

import java.time.LocalDateTime;
import java.util.List;

@Stateless
public class SolNImplantacionResultadoServiceImpl implements SolNImplantacionResultadoService {
    @Inject
    private SolNImplantacionResultadoRepository solNImplantacionResultadoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private MiniFormEstRepository miniFormEstRepository;
    @Inject
    private SolNImplantacionResultadoMapper solNImplantacionResultadoMapper;

    @Override
    public List<SolNImplantacionResultadoDto> listarPorSolicitud(Long solicitudId) {
        return solNImplantacionResultadoMapper.toDtoList(
                solNImplantacionResultadoRepository.findBySolicitudId(solicitudId));
    }

    /**
     * Las dos escrituras del paso: mover el estado vigente y dejar constancia del cambio.
     *
     * El orden importa poco porque las dos van en la misma transaccion del @Stateless, pero el
     * nombre que se congela en el historial se toma de la fila de MINIFORMEST que se acaba de
     * resolver, no de lo que mande el cliente.
     */
    @Override
    public SolNImplantacionResultadoDto registrar(SolNImplantacionResultadoRequestDto dto) {
        SolNImplantacionEty solicitud = exigirSolicitud(dto.idImplantacion());
        MiniFormEstEty estado = miniFormEstRepository.findById(dto.idEstado())
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe el estado " + dto.idEstado()));

        solicitud.setEstado(estado);
        solNImplantacionRepository.update(solicitud);

        SolNImplantacionResultadoEty fila = solNImplantacionResultadoMapper.toEntity(dto);
        fila.setSolicitud(solicitud);
        fila.setEstado(estado.getEstado());
        fila.setFechaRegistro(LocalDateTime.now());

        return solNImplantacionResultadoMapper.toDto(
                solNImplantacionResultadoRepository.insert(fila));
    }

    /**
     * Corrige el comentario de una fila ya registrada. NO toca `estado` ni `fechaRegistro`: la
     * fila es el registro de algo que ya paso, y reescribirlo dejaria el historial mintiendo.
     * `idEstado` del request se ignora aca a proposito.
     */
    @Override
    public SolNImplantacionResultadoDto actualizarComentario(Long id, SolNImplantacionResultadoRequestDto dto) {
        SolNImplantacionResultadoEty existente = solNImplantacionResultadoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el resultado de implantacion " + id));
        existente.setComentario(dto.comentario());
        return solNImplantacionResultadoMapper.toDto(
                solNImplantacionResultadoRepository.update(existente));
    }

    private SolNImplantacionEty exigirSolicitud(Long solicitudId) {
        return solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe la solicitud " + solicitudId));
    }
}
