package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionVerificacionDto;
import org.example.dinamicas.dto.ImplantacionVerificacionRequestDto;

// ⭐ EL ENVIO AGREGADO DE LA VERIFICACION.
//
// Una sola operacion que recibe los pasos dinamicos diligenciados y los persiste juntos.
// No reemplaza a los servicios de cada panel: los orquesta. Cada panel sigue siendo dueno
// de su tabla y de sus reglas; esto decide nada mas el orden y la transaccion.
public interface ImplantacionVerificacionService {
    // POST -- ALTA: agrega las filas que vienen a lo que la solicitud ya tenga. Es lo que
    // necesita "crear": la solicitud nace vacia y cada panel se carga una sola vez.
    ImplantacionVerificacionDto registrar(ImplantacionVerificacionRequestDto dto);

    // PUT -- SINCRONIZAR: la solicitud queda con EXACTAMENTE las filas que vienen; las que
    // tenia y no vienen se borran. Es lo que necesita "actualizar": sin esto, reenviar el
    // mismo checklist lo duplicaba (IMPL_CHECKLIST no tiene UNIQUE que lo frene) y reenviar
    // las pruebas chocaba contra UNIQUE (ID_IMPLANTACION, ID_TIPO_PRUEBA).
    //
    // ❗ Reemplaza con lo recibido, asi que el cliente tiene que mandar el lote COMPLETO.
    //    Para eso esta consultar(): se lee el estado, se edita, se devuelve entero.
    ImplantacionVerificacionDto reemplazar(ImplantacionVerificacionRequestDto dto);

    // GET -- el estado completo de la verificacion de una solicitud.
    //
    // No existia forma de leer esto: el GET de cada panel es por id de FILA, no por
    // solicitud, asi que un cliente que abria una solicitud para actualizarla no tenia como
    // enterarse de que filas ya estaban guardadas. Los repositorios ya tenian el
    // findBySolicitudId; lo unico que faltaba era exponerlo.
    ImplantacionVerificacionDto consultar(Long solicitudId);
}
