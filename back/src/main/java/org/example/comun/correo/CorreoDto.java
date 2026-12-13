package org.example.comun.correo;

import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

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

    private boolean html;

    public CorreoDto() {
        to = new ArrayList<>();
        cc = new ArrayList<>();
        cco = new ArrayList<>();
        archivos = new ArrayList<>();
    }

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
