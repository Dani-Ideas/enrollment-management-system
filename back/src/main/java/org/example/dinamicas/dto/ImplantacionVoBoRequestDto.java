package org.example.dinamicas.dto;

import java.io.Serializable;

// ❗ Las tres banderas SI las decide el cliente, y es lo que cambio: son las firmas que
//    mandan los botones de "Dar visto bueno" / "Negar visto bueno" de cada panel. Antes las
//    calculaba ImplantacionVoBoRecalculador desde las filas y este request se guardaba
//    "tal cual" para que el recalculador lo pisara en el siguiente guardado de un panel.
//    Ese recalculador ya no existe: este es el unico camino por el que las banderas cambian.
//
// ❗ No se mandan sueltas. ImplantacionVoBoServiceImpl.exigirCascada() solo acepta los
//    prefijos de la cadena checklist -> pruebas -> documentacion, asi que (f,t,f) o (t,f,t)
//    se rechazan con 409. Negar es mandar las tres en false.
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
