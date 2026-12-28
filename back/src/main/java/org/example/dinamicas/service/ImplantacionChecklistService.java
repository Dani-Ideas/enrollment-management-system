package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;

import java.util.List;

public interface ImplantacionChecklistService {
    // ⭐ Por id de FILA (ID_IMPLANTACION_CHECKLIST), no de la implantacion. El nombre es el
    // de proyectoDebut, donde tambien devuelve un solo DTO. Convive con listarPorSolicitud().
    ImplantacionChecklistDto consultaImplChecklistPorId(Long id);
    ImplantacionChecklistDto crearImplChecklistPorId(ImplantacionChecklistRequestDto dto);
    ImplantacionChecklistDto actualizarImplChecklistPorId(Long id, ImplantacionChecklistRequestDto dto);
    // ❗ ACA ESTABA eliminar(Long). No hay DELETE en este proyecto. No reponerlo.

    // ⭐ Lo que la solicitud tiene hoy. No hay otro camino para leerlo: el GET por /{id} es
    // por id de FILA. Lo consume ImplantacionVerificacionService.consultar().
    List<ImplantacionChecklistDto> listarPorSolicitud(Long idImplantacion);

    // ❗ ACA HABIA DOS METODOS DE LOTE -- crearTodas() y reemplazarTodas() -- para el envio
    //    agregado de la verificacion. Se sacaron: la pantalla ahora guarda el checklist fila
    //    por fila contra crear/actualizar/eliminar, que son las rutas del contrato de
    //    produccion. No reintroducirlos sin que haya un cliente que los llame.
}
