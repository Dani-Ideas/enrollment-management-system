package org.example.dinamicas.service;

import org.example.dinamicas.dto.ImplantacionVerificacionDto;

// ⭐ LA VERIFICACION DE UNA SOLICITUD, ENTERA -- SOLO LECTURA.
//
// ❗ Esto era el ENVIO agregado y ya no lo es. Tenia un registrar() (POST, agrega) y un
//    reemplazar() (PUT, sincroniza) que persistian los cuatro paneles en una transaccion.
//    Se sacaron: ahora cada paso del wizard se guarda solo, contra la ruta de su panel, con
//    su propio boton. Lo unico que queda es la lectura, que no tiene reemplazo -- el GET de
//    cada panel es por id de FILA, no por solicitud.
public interface ImplantacionVerificacionService {
    // GET -- el estado completo de la verificacion de una solicitud.
    ImplantacionVerificacionDto consultar(Long solicitudId);
}
