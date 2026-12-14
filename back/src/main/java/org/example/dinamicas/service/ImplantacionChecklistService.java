package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;

import java.util.List;

public interface ImplantacionChecklistService {
    ImplantacionChecklistDto buscarPorId(Long id);
    ImplantacionChecklistDto crear(ImplantacionChecklistRequestDto dto);
    ImplantacionChecklistDto actualizar(Long id, ImplantacionChecklistRequestDto dto);
    void eliminar(Long id);

    // ⭐ Alta en lote para el envio agregado: el id del padre entra UNA vez y las filas no
    // lo repiten. El checklist sigue siendo el dueno de su persistencia -- el servicio de
    // verificacion orquesta, no escribe en IMPL_CHECKLIST por su cuenta.
    List<ImplantacionChecklistDto> crearTodas(Long solicitudId, List<ImplantacionChecklistFilaRequestDto> filas);

    // ⭐ Lo que la solicitud tiene hoy. No existia ningun camino para leerlo: el GET por
    // /{id} es por id de FILA, y sin esto el cliente no puede saber que hay guardado -- que
    // es justo lo que hace falta antes de reemplazar nada.
    List<ImplantacionChecklistDto> listarPorSolicitud(Long solicitudId);

    // ⭐ SINCRONIZAR: la solicitud queda con EXACTAMENTE estas filas. Las que ya tenia y no
    // vienen, se borran. Es lo que necesita "actualizar": reenviar el lote completo sin
    // duplicar lo que ya estaba.
    List<ImplantacionChecklistDto> reemplazarTodas(Long solicitudId, List<ImplantacionChecklistFilaRequestDto> filas);
}
