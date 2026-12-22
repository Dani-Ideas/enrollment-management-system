package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.ReglaDeNegocioException;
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
    /** SOL_N_IMPLANTACION_RESULTADO.ESTADO es VARCHAR(30); MINIFORMEST.ESTADO admite 100. */
    private static final int MAX_ESTADO = 30;

    @Inject
    private SolNImplantacionResultadoRepository solNImplantacionResultadoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private MiniFormEstRepository miniFormEstRepository;
    @Inject
    private SolNImplantacionResultadoMapper solNImplantacionResultadoMapper;

    /**
     * ❗ DOS CORRECCIONES contra la version de proyectoDebut:
     *
     *    1. Alla se llama buscarPorImplantacion DOS VECES, una para el isEmpty() y otra para
     *       mapear: dos viajes a la base por cada GET. Aca es una sola consulta.
     *    2. Alla una lista vacia lanza excepcion. El historial arranca vacio en TODA solicitud
     *       nueva, asi que eso convierte el caso normal en un error y la pantalla no puede
     *       dibujar el panel. Vacio es vacio.
     */
    @Override
    public List<SolNImplantacionResultadoDto> consultaImplResultadosPorId(Long id) {
        List<SolNImplantacionResultadoEty> filas =
                solNImplantacionResultadoRepository.buscarPorImplantacion(id);
        return solNImplantacionResultadoMapper.toDtoList(filas);
    }

    /**
     * Las dos escrituras del paso: mover el estado vigente y dejar constancia del cambio.
     *
     * El nombre que se congela en el historial sale de la fila de MINIFORMEST recien resuelta,
     * no de lo que mande el cliente. Alla no se valida ninguna de las dos FK.
     */
    @Override
    public SolNImplantacionResultadoDto crearImplResultados(SolNImplantacionResultadoRequestDto dto) {
        SolNImplantacionEty solicitud = exigirSolicitud(dto.idImplantacion());
        MiniFormEstEty estado = exigirEstado(dto.idEstado());

        solicitud.setEstado(estado);
        solNImplantacionRepository.update(solicitud);

        SolNImplantacionResultadoEty fila = solNImplantacionResultadoMapper.toRequestEntity(dto);
        fila.setSolicitud(solicitud);
        fila.setEstado(recortarEstado(estado.getEstado()));
        fila.setFechaRegistro(LocalDateTime.now());

        return solNImplantacionResultadoMapper.toDto(
                solNImplantacionResultadoRepository.insert(fila));
    }

    /**
     * Corrige el comentario de una fila ya registrada. Quien decide que se puede tocar es el
     * mapper, que ignora estado y fechaRegistro; aca no se repite esa lista.
     */
    @Override
    public SolNImplantacionResultadoDto actualizarImplResultadosPorId(
            Long id, SolNImplantacionResultadoRequestDto dto) {
        // Alla el mensaje dice "Checklist no encontrado": quedo de un copiar y pegar.
        SolNImplantacionResultadoEty original = solNImplantacionResultadoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el resultado de implantacion " + id));

        solNImplantacionResultadoMapper.actualizarDesde(original, dto);

        SolNImplantacionResultadoEty actualizada =
                solNImplantacionResultadoRepository.update(original);
        if (actualizada == null) {
            throw new ReglaDeNegocioException(
                    "Fallo al actualizar el resultado de implantacion " + id);
        }
        return solNImplantacionResultadoMapper.toDto(actualizada);
    }

    private SolNImplantacionEty exigirSolicitud(Long solicitudId) {
        return solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe la solicitud " + solicitudId));
    }

    private MiniFormEstEty exigirEstado(Long idEstado) {
        return miniFormEstRepository.findById(idEstado)
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe el estado " + idEstado));
    }

    /** Un nombre de mas de 30 reventaria el insert. Los ocho de hoy entran de sobra. */
    private String recortarEstado(String nombre) {
        return nombre.length() <= MAX_ESTADO ? nombre : nombre.substring(0, MAX_ESTADO);
    }
}
