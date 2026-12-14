package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.ReglaDeNegocioException;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;
import org.example.dinamicas.mapper.ImplantacionPruebaMapper;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionPruebaRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionPruebaService;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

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

    // ⭐ ALTA EN LOTE, para el envio agregado de la verificacion. Ver crearTodas() del
    // checklist: una sola verificacion del padre, un insertAll y un solo recalculo de Vo.Bo.
    @Override
    public List<ImplantacionPruebaDto> crearTodas(Long solicitudId, List<ImplantacionPruebaFilaRequestDto> filas) {
        if (filas == null || filas.isEmpty()) {
            return List.of();
        }
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));

        exigirTipoDePruebaUnico(solicitudId, filas);

        List<ImplantacionPruebaEty> nuevas = new ArrayList<>(filas.size());
        for (ImplantacionPruebaFilaRequestDto fila : filas) {
            ImplantacionPruebaEty entidad = implantacionPruebaMapper.desdeFila(fila);
            entidad.setSolicitud(solicitud);
            nuevas.add(entidad);
        }

        List<ImplantacionPruebaEty> creadas = implantacionPruebaRepository.insertAll(nuevas);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionPruebaMapper.toDto(creadas);
    }

    // ⭐ LA REGLA QUE VIVIA EN EL FRONT.
    //
    // IMPL_PRUEBAS tiene UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA). Sin esta comprobacion el
    // tipo repetido revienta como violacion de constraint, que no es ninguna de las
    // excepciones mapeadas y sale como 500 sin explicacion.
    //
    // Mira las dos fuentes de repetido, porque las dos terminan en el mismo error:
    //   1. el mismo tipo dos veces DENTRO del lote;
    //   2. un tipo que la solicitud YA tiene guardado de un envio anterior.
    //
    // El front tenia la primera (tiposPruebaRepetidos/hayTiposRepetidos) y no podia tener la
    // segunda sin leer la base. Ahora las dos estan del lado que conoce la restriccion.
    private void exigirTipoDePruebaUnico(Long solicitudId, List<ImplantacionPruebaFilaRequestDto> filas) {
        Set<Long> repetidos = new LinkedHashSet<>(tiposRepetidosEnElLote(filas));
        Set<Long> enElLote = tiposDelLote(filas);
        for (ImplantacionPruebaEty guardada : implantacionPruebaRepository.findBySolicitudId(solicitudId)) {
            if (guardada.getTipoPrueba() != null && enElLote.contains(guardada.getTipoPrueba().getId())) {
                repetidos.add(guardada.getTipoPrueba().getId());
            }
        }
        if (!repetidos.isEmpty()) {
            throw new ReglaDeNegocioException(
                    "La solicitud " + solicitudId + " no puede tener dos pruebas del mismo tipo. "
                            + "Tipos repetidos en el envio o ya guardados: " + repetidos);
        }
    }

    // Al REEMPLAZAR, lo guardado se borra en la misma transaccion, asi que no cuenta como
    // conflicto: solo importa que el lote no traiga el mismo tipo dos veces.
    private void exigirTipoDePruebaUnicoEnElLote(List<ImplantacionPruebaFilaRequestDto> filas) {
        Set<Long> repetidos = tiposRepetidosEnElLote(filas);
        if (!repetidos.isEmpty()) {
            throw new ReglaDeNegocioException(
                    "El envio trae dos pruebas del mismo tipo. Tipos repetidos: " + repetidos);
        }
    }

    private Set<Long> tiposDelLote(List<ImplantacionPruebaFilaRequestDto> filas) {
        Set<Long> tipos = new LinkedHashSet<>();
        if (filas == null) return tipos;
        for (ImplantacionPruebaFilaRequestDto fila : filas) {
            tipos.add(fila.idTipoPrueba());
        }
        return tipos;
    }

    private Set<Long> tiposRepetidosEnElLote(List<ImplantacionPruebaFilaRequestDto> filas) {
        Set<Long> vistos = new LinkedHashSet<>();
        Set<Long> repetidos = new LinkedHashSet<>();
        if (filas == null) return repetidos;
        for (ImplantacionPruebaFilaRequestDto fila : filas) {
            if (!vistos.add(fila.idTipoPrueba())) {
                repetidos.add(fila.idTipoPrueba());
            }
        }
        return repetidos;
    }

    @Override
    public List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId) {
        return implantacionPruebaMapper.toDto(
                implantacionPruebaRepository.findBySolicitudId(solicitudId));
    }

    // ⭐ SINCRONIZAR, para "actualizar": la solicitud queda con exactamente las pruebas que
    // vienen.
    //
    // ❗ MERGE POR TIPO, y NO "deleteAll + insertAll" como hace el checklist. Esa version
    //    existio y fallaba con un 500:
    //
    //      Unique index or primary key violation: "UK_IMPL_PRUEBAS_IMPL_TIPO_INDEX_F
    //      ON PUBLIC.IMPL_PRUEBAS(ID_IMPLANTACION, ID_TIPO_PRUEBA)"
    //      Query: InsertObjectQuery(ImplantacionPruebaEty)
    //
    //    El motivo es el orden de escritura de JPA: dentro de una transaccion EclipseLink
    //    NO ejecuta las sentencias en el orden en que se las pedis, sino agrupadas por tipo
    //    de operacion -- primero los INSERT y los DELETE al final. Asi que el deleteAll
    //    todavia no habia tocado la base cuando el insert de un tipo ya guardado choco
    //    contra el UNIQUE.
    //
    //    Se podria forzar un flush entre medio, pero eso es pelearle al ORM. Aca sobra:
    //    (ID_IMPLANTACION, ID_TIPO_PRUEBA) es unico, o sea que el tipo YA ES la clave
    //    natural de la fila. Entonces:
    //      - el tipo que viene y ya estaba  -> se ACTUALIZA esa misma fila (no se inserta);
    //      - el tipo que viene y no estaba  -> se inserta;
    //      - el tipo que estaba y no viene  -> se borra.
    //    Ningun insert apunta nunca a un tipo que exista, asi que el UNIQUE no se puede
    //    violar y da igual en que orden decida escribir EclipseLink. De paso las filas que
    //    sobreviven conservan su id en vez de nacer de nuevo.
    //
    // El checklist si puede borrar e insertar: IMPL_CHECKLIST no tiene UNIQUE ni clave
    // natural (sus filas no traen id), asi que ahi no hay con que emparejar ni que violar.
    @Override
    public List<ImplantacionPruebaDto> reemplazarTodas(Long solicitudId, List<ImplantacionPruebaFilaRequestDto> filas) {
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));

        // Lo unico que sigue siendo conflicto es el mismo tipo dos veces DENTRO del lote:
        // los tipos ya guardados no estorban, porque se actualizan en vez de insertarse.
        exigirTipoDePruebaUnicoEnElLote(filas);
        List<ImplantacionPruebaFilaRequestDto> lote = filas == null ? List.of() : filas;

        Map<Long, ImplantacionPruebaEty> guardadasPorTipo = new LinkedHashMap<>();
        for (ImplantacionPruebaEty guardada : implantacionPruebaRepository.findBySolicitudId(solicitudId)) {
            if (guardada.getTipoPrueba() != null) {
                guardadasPorTipo.put(guardada.getTipoPrueba().getId(), guardada);
            }
        }

        List<ImplantacionPruebaEty> aActualizar = new ArrayList<>();
        List<ImplantacionPruebaEty> aInsertar = new ArrayList<>();
        for (ImplantacionPruebaFilaRequestDto fila : lote) {
            ImplantacionPruebaEty entidad = implantacionPruebaMapper.desdeFila(fila);
            entidad.setSolicitud(solicitud);
            // remove() y no get(): lo que quede en el mapa al terminar es, por descarte,
            // lo que el cliente ya no manda.
            ImplantacionPruebaEty guardada = guardadasPorTipo.remove(fila.idTipoPrueba());
            if (guardada == null) {
                aInsertar.add(entidad);
            } else {
                entidad.setId(guardada.getId());
                aActualizar.add(entidad);
            }
        }

        if (!guardadasPorTipo.isEmpty()) {
            implantacionPruebaRepository.deleteAll(new ArrayList<>(guardadasPorTipo.values()));
        }

        // Se indexan por tipo las que vuelven de la base para poder devolverlas en el mismo
        // orden en que las mando el cliente: updateAll e insertAll son dos llamadas, y
        // concatenarlas tal cual pondria todas las actualizadas antes que las nuevas.
        Map<Long, ImplantacionPruebaEty> persistidas = new LinkedHashMap<>();
        if (!aActualizar.isEmpty()) {
            for (ImplantacionPruebaEty e : implantacionPruebaRepository.updateAll(aActualizar)) {
                persistidas.put(e.getTipoPrueba().getId(), e);
            }
        }
        if (!aInsertar.isEmpty()) {
            for (ImplantacionPruebaEty e : implantacionPruebaRepository.insertAll(aInsertar)) {
                persistidas.put(e.getTipoPrueba().getId(), e);
            }
        }

        List<ImplantacionPruebaEty> enOrden = new ArrayList<>(lote.size());
        for (ImplantacionPruebaFilaRequestDto fila : lote) {
            ImplantacionPruebaEty e = persistidas.get(fila.idTipoPrueba());
            if (e != null) enOrden.add(e);
        }

        voBoRecalculador.recalcular(solicitudId);
        return implantacionPruebaMapper.toDto(enOrden);
    }

    private ImplantacionPruebaEty obtener(Long id) {
        return implantacionPruebaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la prueba " + id));
    }
}
