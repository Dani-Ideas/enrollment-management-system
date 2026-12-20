package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

/**
 * ❗ SIN `id`. IMPL_PRUEBAS no tiene PK sustituta: su clave es (idImplantacion, idTipoPrueba)
 *    y los dos campos ya estan aca. El `Long id` que habia antes era la columna
 *    ID_IMPLANTACION_PRUEBA, que no existe en la tabla real.
 */
public record ImplantacionPruebaDto(
        // ⚠️ SIN prefijo `id` en los tres, al reves que el checklist, y la solicitud va
        //    entera. Asi lo espera el front (SolNImplantacionPruebasDto); la asimetria
        //    viene del contrato, no de aca. Eran idImplantacion/idTipoPrueba/idEstado.
        SolNImplantacionDto implantacion,
        CatTipoPruebaDto prueba,
        MiniFormEstDto estado,
        String ruta,
        String alcance,
        String resultado,
        String comentario
) implements Serializable {
}
