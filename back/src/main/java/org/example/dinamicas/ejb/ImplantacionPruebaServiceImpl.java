package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;
import org.example.dinamicas.mapper.ImplantacionPruebaMapper;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionPruebaRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionPruebaService;

import java.util.List;

@Stateless
public class ImplantacionPruebaServiceImpl implements ImplantacionPruebaService {
    @Inject
    private ImplantacionPruebaRepository implantacionPruebaRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionPruebaMapper implantacionPruebaMapper;
    @Inject
    private ImplantacionVoBoRecalculador voBoRecalculador;

    @Override
    public ImplantacionPruebaDto buscarPorId(Long id) {
        return implantacionPruebaMapper.toDto(obtener(id));
    }

    @Override
    public ImplantacionPruebaDto crear(ImplantacionPruebaRequestDto dto) {
        Long solicitudId = dto.idImplantacion();
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionPruebaEty nuevo = implantacionPruebaMapper.toEntity(dto);
        nuevo.setSolicitud(solicitud);
        ImplantacionPruebaEty creado = implantacionPruebaRepository.insert(nuevo);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionPruebaMapper.toDto(creado);
    }

    @Override
    public ImplantacionPruebaDto actualizar(Long id, ImplantacionPruebaRequestDto dto) {
        ImplantacionPruebaEty existente = obtener(id);
        implantacionPruebaMapper.actualizarDesde(existente, dto);
        ImplantacionPruebaEty actualizado = implantacionPruebaRepository.update(existente);
        voBoRecalculador.recalcular(existente.getSolicitud().getId());
        return implantacionPruebaMapper.toDto(actualizado);
    }

    @Override
    public void eliminar(Long id) {
        ImplantacionPruebaEty existente = obtener(id);
        Long solicitudId = existente.getSolicitud().getId();
        implantacionPruebaRepository.delete(existente);
        voBoRecalculador.recalcular(solicitudId);
    }

    @Override
    public List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId) {
        return implantacionPruebaMapper.toDto(
                implantacionPruebaRepository.findBySolicitudId(solicitudId));
    }

    // ❗ ACA ESTABAN crearTodas(), reemplazarTodas() y las cuatro validaciones del
    //    UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA) sobre el lote entero. Se fueron con el
    //    envio agregado: la pantalla guarda fila por fila con crear/actualizar/eliminar.
    //
    //    El UNIQUE lo sigue cuidando la base -- un tipo repetido da 500, no 409 -- y el
    //    front avisa antes de mandar con tiposPruebaRepetidos(). Si algun dia hace falta la
    //    regla del lado del servidor, va en crear()/actualizar(), que son los que quedaron.

    private ImplantacionPruebaEty obtener(Long id) {
        return implantacionPruebaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la prueba " + id));
    }
}
