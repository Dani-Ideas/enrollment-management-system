package org.example.comun.correo;

import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

// Un correo listo para salir. MISMA FORMA que CorreoDto de proyectoDebut, campo por campo,
// para que TransmisionServiceImpl sea literalmente el mismo archivo en los dos proyectos.
//
// Es una clase mutable con getters/setters de Lombok, y no un record, A PROPOSITO: el
// emisor la completa en dos etapas -- quien redacta pone asunto/cuerpo/destinatarios, y
// TransmisionServiceImpl le agrega remitente y host leidos de la configuracion del
// servidor justo antes de enviar. Es el unico DTO mutable del proyecto; los que cruzan HTTP
// siguen siendo records.
//
// Lo unico que no esta alla es la bandera html (ver abajo).
@Getter
@Setter
public class CorreoDto {

    private String asunto;
    private String cuerpoMensaje;
    private String remitenteNombre;
    private String remitenteCorreo;
    private String hostServer;
    private List<String> to;
    private List<String> cc;
    private List<String> cco;
    private List<ArchivoAdjuntoDto> archivos;

    // true  -> cuerpoMensaje es HTML y se manda tal cual (es lo que hace proyectoDebut:
    //          sus plantillas son <h3> con estilos en linea).
    // false -> cuerpoMensaje es TEXTO PLANO. Es el default aca porque TemplateImplantacion
    //          arma los avisos con saltos de linea, y mandar eso como text/html los
    //          colapsaria en un solo parrafo.
    private boolean html;

    public CorreoDto() {
        to = new ArrayList<>();
        cc = new ArrayList<>();
        cco = new ArrayList<>();
        archivos = new ArrayList<>();
    }

    // Todas las direcciones que van a recibir el correo, sin importar en que campo estan.
    // Sirve para dos cosas: decidir si hay algo que enviar y mostrar a quien se le mando
    // (o se le habria mandado) en el log y en la respuesta del endpoint.
    public List<String> todosLosDestinatarios() {
        List<String> todos = new ArrayList<>();
        todos.addAll(to == null ? List.of() : to);
        todos.addAll(cc == null ? List.of() : cc);
        todos.addAll(cco == null ? List.of() : cco);
        return List.copyOf(todos);
    }

    public boolean sinDestinatarios() {
        return todosLosDestinatarios().isEmpty();
    }
}
