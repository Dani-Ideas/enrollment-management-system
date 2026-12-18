package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;

import java.io.Serializable;

public record ImplantacionChecklistDto(
        Long id,
        // ❗ La solicitud COMPLETA, no su id, aunque el nombre diga `id`. Es lo que espera
        //    el front (SolNImplantacionChecklistDto). Era `Long idImplantacion`.
        SolNImplantacionDto idImplantacion,
        CatEtapaImplantacionDto idEtapaImplantacion,
        MiniFormEstDto idEstado,
        MiniFormRespDto idResponsable,
        String seccion,
        String actividad,
        String descripcion,
        String conexion,
        String comentario
) implements Serializable {
}
