package org.example.dinamicas.service;

import org.example.dinamicas.dto.NotificacionImplantacionDto;
import org.example.dinamicas.dto.NotificacionImplantacionRequestDto;
import org.example.dinamicas.model.SolNImplantacionEty;

// 📧 Los avisos por correo de una solicitud de implantacion. Es el equivalente de los
// generarCorreoX() de TransmisionService en proyectoDebut (generarCorreoGOF,
// generarCorreoCOI, generarCorreoTimerFinDia...), pero del dominio de ESTE proyecto: alla
// hay un metodo por lista de destinatarios del portal, aca hay uno por motivo de aviso.
//
// Los avisos salen de dos lugares distintos, y la diferencia entre ellos es importante:
//
//   - generarCorreoImplantacion() lo pide el USUARIO desde el wizard. Es sincronico y
//     devuelve que paso, porque la pantalla tiene que decirselo.
//   - avisarAlta() y avisarVoBoCompleto() los dispara el BACKEND al guardar. No devuelven
//     nada y el envio real queda en segundo plano: son un efecto secundario del alta, no
//     parte del alta.
public interface NotificacionImplantacionService {

    NotificacionImplantacionDto generarCorreoImplantacion(NotificacionImplantacionRequestDto request);

    void avisarAlta(SolNImplantacionEty solicitud);

    void avisarVoBoCompleto(SolNImplantacionEty solicitud);
}
