package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

// La respuesta del envio agregado.
//
// ❗ "checklist" y "pruebas" traen lo CREADO en esta llamada, no todo lo que tiene la
//    solicitud. "documento" y "avisoVersiones" son 1:1, asi que ahi si es el estado final
//    de la fila, venga de este envio o de uno anterior.
//
// ⭐ El Vo.Bo. viene ya recalculado. Es el motivo de devolverlo: el front hacia un GET a
//    /solicitudesImplVOBO/{id} despues de cada envio para enterarse de lo que el backend
//    acababa de decidir. Ahora viaja en la misma respuesta. Puede ser null si la solicitud
//    todavia no tiene fila en IMPL_VOBO (nada que recalcular porque no se mando nada).
public record ImplantacionVerificacionDto(
        Long idImplantacion,
        List<ImplantacionChecklistDto> checklist,
        List<ImplantacionPruebaDto> pruebas,
        ImplantacionDocumentoDto documento,
        ImplantacionAvisoVersionDto avisoVersiones,
        ImplantacionVoBoDto voBo,
        // 🐯 📄 La grilla importada desde Word (SOL_R_IMPLANTACION_DOCUMENTO).
        //
        // Siempre es el total de la solicitud, nunca "lo creado en esta llamada": esta tabla
        // no tiene ruta de envio agregado, se escribe por su propio /confirmar.
        //
        // ⚠️ NO confundir con `documento`, que es IMPL_DOCUMENTO, el panel 1:1 de arriba.
        List<ImplantacionDocumentoImportacionDto> documentosImportados
) implements Serializable {
}
