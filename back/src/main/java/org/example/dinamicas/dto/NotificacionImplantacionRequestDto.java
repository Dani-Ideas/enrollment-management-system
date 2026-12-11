package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.io.Serializable;
import java.util.List;

// 📧 Lo que el front manda para que salga un correo de aviso. Es el cuerpo de
// POST /api/v2/correos/implantacion.
//
// MISMA FORMA que NotificacionImplantacionRequestDto de proyectoDebut, mas tres campos
// (asunto, cuerpo, para) que estan explicados abajo.
//
// Lo que el front NO manda: a quien. Ese dato no se le cree -- los destinatarios los
// resuelve el servidor desde MINIFORMRESP.CORREO y la lista autorizada del servidor
// (ver NotificacionImplantacionServiceImpl). Si el front pudiera elegir libremente, el
// detalle de una implantacion se podria mandar a cualquier direccion escrita a mano.
//
// VALIDACION: con Bean Validation y @Valid en el controller, no con un constructor compacto
// que lance IllegalArgumentException. La diferencia importa: asi un cuerpo incompleto sale
// como 400 con el campo roto nombrado (ValidationExceptionMapper), y no como un 500 sin
// explicacion desde las entrañas de JSON-B, que es lo que pasa cuando el constructor
// canonico de un record tira una excepcion durante la deserializacion.
public record NotificacionImplantacionRequestDto(

        // ---- Datos de la solicitud -------------------------------------------------
        // null cuando la solicitud todavia no existe (alta sin confirmar): el correo se
        // puede preparar igual y sale "(sin número todavía)".
        Long solicitudId,
        String proyecto,
        String version,
        String sistema,
        String ambiente,
        String estado,
        String descripcion,
        // Texto ya formateado por el front, no fechas: el correo las muestra tal cual.
        String fechaPlanteada,
        String fechaReal,
        String responsableProyecto,
        String responsableDesarrollo,
        String responsableImplantacion,

        // ---- Datos del paso --------------------------------------------------------
        // "checklist" | "pruebas" | "vobo" | ... Viaja como texto libre A PROPOSITO: el
        // backend no conoce los pasos del wizard, para el es una etiqueta con la que
        // clasificar el aviso. Un paso nuevo en el front no rompe este endpoint.
        @NotBlank
        @Size(max = 60)
        String paso,
        String tituloPaso,
        String resumenPaso,
        List<String> detalles,
        List<String> pendientes,

        // ---- Configuracion ---------------------------------------------------------
        // "aviso" | "detalle" | "accion". Un valor desconocido cae en "aviso"
        // (TemplateImplantacion.PlantillaId.desde), no falla.
        String plantilla,

        // ---- Lo que NO esta en proyectoDebut ---------------------------------------
        //
        // asunto y cuerpo: el borrador EDITADO por el usuario. El wizard muestra la
        // plantilla ya armada y deja corregirla antes de mandar, y respetar esa correccion
        // es justamente el sentido de que sea editable. Si vienen vacios, el asunto y el
        // cuerpo los arma el servidor con TemplateImplantacion a partir de los campos de
        // arriba -- que es el modo en el que el front no necesita plantillas para nada.
        String asunto,
        String cuerpo,

        // "para": a quien PIDE mandarlo el usuario, separado por coma o ";". Es un PEDIDO,
        // no una orden: el servidor acepta de aca solo las direcciones que ya estaban
        // autorizadas y descarta el resto (ver el servicio). Vacio = a todos los
        // responsables de la solicitud.
        String para

) implements Serializable {

    // Las listas nunca llegan null a las plantillas: un cuerpo JSON sin "detalles" es lo
    // normal cuando el paso no tiene nada que detallar.
    public NotificacionImplantacionRequestDto {
        detalles = detalles == null ? List.of() : List.copyOf(detalles);
        pendientes = pendientes == null ? List.of() : List.copyOf(pendientes);
    }
}
