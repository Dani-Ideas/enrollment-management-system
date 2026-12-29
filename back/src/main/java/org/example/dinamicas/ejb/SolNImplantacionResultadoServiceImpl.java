package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.ReglaDeNegocioException;
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.mapper.SolNImplantacionResultadoMapper;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;
import org.example.dinamicas.repository.ImplantacionVoBoRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.repository.SolNImplantacionResultadoRepository;
import org.example.dinamicas.service.SolNImplantacionResultadoService;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.service.ReadOnlyCatalogService;

import java.time.LocalDateTime;
import java.util.List;

/** 🪓 Slice de resultado: las dos escrituras del cambio de estado. */
@Stateless
public class SolNImplantacionResultadoServiceImpl implements SolNImplantacionResultadoService {
    @Inject
    private SolNImplantacionResultadoRepository solNImplantacionResultadoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionVoBoRepository implantacionVoBoRepository;
    @Inject
    private ReadOnlyCatalogService readOnlyCatalogService;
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
     * El estado de la fila sale del catalogo recien resuelto, no de lo que mande el cliente.
     * Alla no se valida ninguna de las dos FK.
     */
    @Override
    public SolNImplantacionResultadoDto crearImplResultados(SolNImplantacionResultadoRequestDto dto) {
        SolNImplantacionEty solicitud = exigirSolicitud(dto.idImplantacion());
        exigirVoBoCompleto(dto.idImplantacion());
        MiniFormEstEty estado = readOnlyCatalogService.getEstadoEty(dto.idEstado().idEstado());

        solicitud.setEstado(estado);
        solNImplantacionRepository.update(solicitud);

        SolNImplantacionResultadoEty fila = solNImplantacionResultadoMapper.toRequestEntity(dto);
        fila.setSolicitud(solicitud);
        fila.setIdEstado(estado);
        fila.setFechaRegistro(LocalDateTime.now());

        return solNImplantacionResultadoMapper.toDto(
                solNImplantacionResultadoRepository.insert(fila));
    }

    /**
     * Corrige el comentario de una fila ya registrada, y nada mas: la escritura va a mano,
     * campo por campo, en vez de pasar por el mapper. `estado` y `fechaRegistro` no se tocan
     * porque la fila es constancia de algo que ya paso.
     */
    @Override
    public SolNImplantacionResultadoDto actualizarImplResultadosPorId(
            Long id, SolNImplantacionResultadoRequestDto dto) {
        // Alla el mensaje dice "Checklist no encontrado": quedo de un copiar y pegar.
        SolNImplantacionResultadoEty original = solNImplantacionResultadoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el resultado de implantacion " + id));

        original.setComentario(dto.comentario());

        return solNImplantacionResultadoMapper.toDto(
                solNImplantacionResultadoRepository.update(original));
    }

    /**
     * 🚦 LA PUERTA DEL VO.BO.: no se registra un resultado hasta que checklist, pruebas y
     * documentacion esten en true.
     *
     * El wizard ya corta el paso antes de llegar (el tope de maxStep en
     * useSolImplantacionForm), asi que esto es para lo que no pasa por el wizard. 409 y no
     * 422: no hay ninguna referencia invalida, lo que falta es que se cumpla la condicion.
     *
     * Sin fila de IMPL_VOBO tampoco se pasa. Una solicitud sin ningun panel guardado no
     * tiene fila -- el recalculador la crea en el primer guardado --, y eso es exactamente
     * "le faltan los tres".
     */
    private void exigirVoBoCompleto(Long solicitudId) {
        ImplantacionVoBoEty voBo = implantacionVoBoRepository.findBySolicitudId(solicitudId)
                .orElse(null);
        if (voBo == null || !voBo.isChecklist() || !voBo.isPruebas() || !voBo.isDocumentacion()) {
            throw new ReglaDeNegocioException(
                    "El Vo.Bo. de la solicitud " + solicitudId + " no esta completo: "
                            + "checklist, pruebas y documentacion tienen que estar los tres "
                            + "antes de registrar un resultado de implantacion");
        }
    }

    private SolNImplantacionEty exigirSolicitud(Long solicitudId) {
        return solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe la solicitud " + solicitudId));
    }
}
