package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;

import java.util.List;

public interface ImplantacionPruebaService {
    /**
     * 🔑 UPSERT por la clave compuesta (idImplantacion, idTipoPrueba), que viaja entera en el
     * cuerpo del request.
     *
     * ❗ ACA HABIA buscarPorId(Long), crear(), actualizar(Long, ...) y eliminar(Long). Los
     *    cuatro trabajaban con la PK sustituta ID_IMPLANTACION_PRUEBA, que no existe en la
     *    tabla real: la clave es compuesta. Sin columna sustituta no hay "el id de la fila",
     *    asi que crear y actualizar son la misma operacion -- la fila esta o no esta, y la
     *    clave la trae el cliente.
     *
     *    eliminar() se fue por otro motivo, el mismo que en el checklist: en este proyecto no
     *    hay metodos de eliminacion. No reponerlo.
     */
    ImplantacionPruebaDto guardar(ImplantacionPruebaRequestDto dto);

    // ⭐ Ver listarPorSolicitud() del checklist: lo mismo para IMPL_PRUEBAS.
    List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId);

    // ❗ ACA HABIA crearTodas() y reemplazarTodas() para el envio agregado, y con ellos la
    //    validacion del UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA) sobre el lote entero. Se
    //    sacaron junto con el agregado -- y la pareja dejo de ser un UNIQUE para ser la PK,
    //    con lo cual el choque de tipos repetidos ya no puede ni llegar a la base: dos filas
    //    con el mismo tipo son la MISMA fila, y la segunda actualiza a la primera.
}
