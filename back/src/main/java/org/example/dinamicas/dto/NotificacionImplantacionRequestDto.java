package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.io.Serializable;
import java.util.List;

// 📧 Lo que el front manda para que salga un correo de aviso.
public record NotificacionImplantacionRequestDto(

        Long solicitudId,
        String proyecto,
        String version,
        String sistema,
        String ambiente,
        String estado,
        String descripcion,
        String fechaPlanteada,
        String fechaReal,
        String responsableProyecto,
        String responsableDesarrollo,
        String responsableImplantacion,

        @NotBlank
        @Size(max = 60)
        String paso,
        String tituloPaso,
        String resumenPaso,
        List<String> detalles,
        List<String> pendientes,

        String plantilla,

        String asunto,
        String cuerpo,

        String para

) implements Serializable {
    public NotificacionImplantacionRequestDto {
        detalles = detalles == null ? List.of() : List.copyOf(detalles);
        pendientes = pendientes == null ? List.of() : List.copyOf(pendientes);
    }
}
