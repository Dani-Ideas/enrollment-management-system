package org.example.dinamicas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.io.Serializable;
import java.util.List;

// ⭐ EL ENVIO DE LA VERIFICACION, EN UN SOLO CUERPO.
//
// Un POST con los pasos dinamicos que el cliente diligencio, y nada mas. Reemplaza la
// secuencia de N POST (uno por fila de checklist + uno por fila de prueba) que el front
// hacia a mano contra /solicitudesImplChecklist y /solicitudesNImplPruebas.
//
// ❗ PAYLOAD PARCIAL: clave ausente (null) = "ese paso no se diligencio", NO "borralo".
//    El servicio no toca lo que no viene. Pueden venir los cuatro paneles, uno solo, o
//    ninguno -- cuando alcanza con el alta de la solicitud, este endpoint se llama igual y
//    simplemente devuelve el estado actual sin escribir nada.
//
// ❗ QUE NO VIENE ACA: el Vo.Bo. IMPL_VOBO no es entrada, es SALIDA. Lo calcula
//    ImplantacionVoBoRecalculador a partir de checklist + pruebas + documento, y vuelve ya
//    recalculado en ImplantacionVerificacionDto. El cliente no opina sobre el.
//
// ❗ QUE REGLAS **NO** ESTAN ACA: ninguna del entorno. Que ambiente lleva documentacion y
//    Vo.Bo., que pasos tiene el wizard y en que orden, es decision del front. El backend
//    recibe lo que le mandan y lo completa; no sabe ni pregunta de que ambiente salio.
//
// El id de la solicitud viaja una sola vez, aca en la raiz. Las filas no lo repiten (ver
// ImplantacionChecklistFilaRequestDto).
public record ImplantacionVerificacionRequestDto(
        @NotNull Long idImplantacion,
        @Valid List<ImplantacionChecklistFilaRequestDto> checklist,
        @Valid List<ImplantacionPruebaFilaRequestDto> pruebas,
        @Valid ImplantacionDocumentoRequestDto documento,
        @Valid ImplantacionAvisoVersionRequestDto avisoVersiones
) implements Serializable {

    // null y [] significan lo mismo para los paneles 1:N -- "no hay filas que agregar" --,
    // asi que el servicio no tiene que preguntar por los dos.
    public List<ImplantacionChecklistFilaRequestDto> checklistOVacio() {
        return checklist == null ? List.of() : checklist;
    }

    public List<ImplantacionPruebaFilaRequestDto> pruebasOVacio() {
        return pruebas == null ? List.of() : pruebas;
    }
}
