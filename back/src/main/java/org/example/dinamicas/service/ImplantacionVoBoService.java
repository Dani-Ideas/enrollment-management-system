package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionVoBoDto;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;

public interface ImplantacionVoBoService {
    ImplantacionVoBoDto buscarPorSolicitud(Long solicitudId);

    // Lo mismo, pero devuelve null en vez de lanzar cuando la solicitud todavia no tiene
    // fila en IMPL_VOBO.
    //
    // Hace falta porque "no hay Vo.Bo. todavia" significa dos cosas distintas segun quien
    // pregunte. Para GET /v2/solicitudesImplVOBO/{id}, que pide ESE recurso, es un 404
    // legitimo. Para el agregado de /v2/solicitudesImplVerificacion no lo es: ahi el Vo.Bo.
    // es un campo mas de la respuesta, y una solicitud recien creada no tiene ninguno --
    // contestar 404 haria fallar el primer guardado del alta, que es justo cuando nunca
    // puede haber Vo.Bo.
    //
    // ❗ No alcanza con atrapar la excepcion en el que llama: RecursoNoEncontradoException
    //    es una RuntimeException lanzada desde un EJB, asi que marca la transaccion para
    //    rollback antes de que nadie pueda atraparla, y el commit fallaria igual. Por eso
    //    la consulta que no encuentra nada no tiene que lanzar en primer lugar.
    ImplantacionVoBoDto buscarPorSolicitudONulo(Long solicitudId);

    ImplantacionVoBoDto guardar(Long solicitudId, ImplantacionVoBoRequestDto dto);
}
