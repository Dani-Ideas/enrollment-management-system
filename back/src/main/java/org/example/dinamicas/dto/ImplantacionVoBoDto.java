package org.example.dinamicas.dto;

import java.io.Serializable;

// El Vo.Bo. de una solicitud: SOLO lo que calcula ImplantacionVoBoRecalculador.
//
// ❗ "id" ES el id de la solicitud. La PK de IMPL_VOBO es tambien la FK, asi que no hay un
//    id propio del Vo.Bo. ni un "solicitudId" aparte: son el mismo numero.
//
// ❗ NO HAY ESTADO. Hubo un catalogo anidado de revision humana (MINIFORMEST >= 400) que
//    era invencion de la imitacion; la tabla real son el id y estos tres booleanos.
public record ImplantacionVoBoDto(
        Long id,
        boolean pruebas,
        boolean checklist,
        boolean documentacion
) implements Serializable {
}
