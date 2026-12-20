package org.example.dinamicas.dto;

import java.io.Serializable;

// ❗ Las tres banderas NO las decide el cliente: las calcula ImplantacionVoBoRecalculador a
//    partir del checklist, las pruebas y el documento. Este request existe para la ruta
//    PUT /solicitudesImplVOBO/{id} del contrato de produccion, que el front manda con los
//    valores que ya tenia; el servidor los guarda tal cual y el recalculador los pisa en el
//    siguiente guardado de un panel.
//
// ❗ "id" ES el id de la solicitud (PK compartida con la FK). Lo ignora el mapper: el id de
//    la entidad lo deriva @MapsId desde la relacion, no este campo.
public record ImplantacionVoBoRequestDto(
        Long id,
        boolean pruebas,
        boolean checklist,
        boolean documentacion
) implements Serializable {
}
