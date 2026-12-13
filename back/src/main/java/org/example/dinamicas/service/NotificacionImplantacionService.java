package org.example.dinamicas.service;

import org.example.dinamicas.dto.NotificacionImplantacionDto;
import org.example.dinamicas.dto.NotificacionImplantacionRequestDto;
import org.example.dinamicas.model.SolNImplantacionEty;

// 📧 Los avisos por correo de una solicitud de implantacion.
public interface NotificacionImplantacionService {
    NotificacionImplantacionDto generarCorreoImplantacion(NotificacionImplantacionRequestDto request);

    void avisarAlta(SolNImplantacionEty solicitud);

    void avisarVoBoCompleto(SolNImplantacionEty solicitud);
}
