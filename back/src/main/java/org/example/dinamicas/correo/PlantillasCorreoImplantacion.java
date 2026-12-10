package org.example.dinamicas.correo;

import jakarta.ejb.Stateless;
import org.example.comun.FormatosJson;
import org.example.comun.correo.MensajeCorreo;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.estaticos.model.MiniFormRespEty;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

// 📧 CORREOS -- quien redacta los avisos de una solicitud de implantacion.
//
// Es el espejo del lado del servidor de frontend/src/components/correos/correos.ts, que
// arma la MISMA propuesta en pantalla para que el usuario la revise. Las dos redacciones
// se parecen a proposito: el usuario ve en el wizard lo que despues sale de verdad.
//
// La diferencia esta en los destinatarios. El front, que no tiene las direcciones, las
// inventa a partir del nombre (correoDe() en perfiles.ts). Aca salen de MINIFORMRESP.CORREO,
// que es la unica fuente real.
//
// Vive en dinamicas/ y no en comun/ porque conoce SolNImplantacionEty, y la direccion de
// dependencias del proyecto es dinamicas -> estaticos -> comun. comun/correo solo sabe de
// MensajeCorreo.
@Stateless
public class PlantillasCorreoImplantacion {

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern(FormatosJson.FECHA_HORA);

    // El aviso del alta. Mismo texto que correosDeCreacion() en el front.
    public MensajeCorreo delAlta(SolNImplantacionEty solicitud) {
        String asunto = "Solicitud #%d creada - %s (%s)".formatted(
                solicitud.getId(), solicitud.getProyecto(), solicitud.getVersion());

        String cuerpo = """
                Se registró la solicitud de implantación para %s, versión %s, en el ambiente %s.

                Sistema: %s
                Estado: %s
                Fecha de implantación planeada: %s

                Queda pendiente cargar checklist, pruebas y documentación para el Vo.Bo.
                """.formatted(
                solicitud.getProyecto(),
                solicitud.getVersion(),
                texto(solicitud.getAmbiente() == null ? null : solicitud.getAmbiente().getNombre()),
                texto(solicitud.getSistema() == null ? null : solicitud.getSistema().getNombre()),
                texto(solicitud.getEstado() == null ? null : solicitud.getEstado().getEstado()),
                fecha(solicitud.getFechaImplantacionPlanteada()));

        return new MensajeCorreo(destinatariosDe(solicitud), asunto, cuerpo);
    }

    // El aviso de que el Vo.Bo. quedo completo. Mismo texto que correosDeVoBo() en el front.
    public MensajeCorreo delVoBoCompleto(SolNImplantacionEty solicitud) {
        String asunto = "Vo.Bo. completo - %s (%s)".formatted(
                solicitud.getProyecto(), solicitud.getVersion());

        String cuerpo = """
                Checklist, pruebas y documentación de %s quedaron las tres verificadas, así que
                el Vo.Bo. de la solicitud #%d está completo.

                Ambiente: %s
                Sistema: %s
                Fecha de implantación planeada: %s
                Fecha de implantación real: %s

                %s
                """.formatted(
                solicitud.getProyecto(),
                solicitud.getId(),
                texto(solicitud.getAmbiente() == null ? null : solicitud.getAmbiente().getNombre()),
                texto(solicitud.getSistema() == null ? null : solicitud.getSistema().getNombre()),
                fecha(solicitud.getFechaImplantacionPlanteada()),
                fecha(solicitud.getFechaImplantacionReal()),
                solicitud.getDescripcion() == null || solicitud.getDescripcion().isBlank()
                        ? "Sin descripción de cambios."
                        : solicitud.getDescripcion());

        return new MensajeCorreo(destinatariosDe(solicitud), asunto, cuerpo);
    }

    // Los tres responsables de la solicitud, SIN REPETIR: en varias solicitudes la misma
    // persona ocupa dos roles, y mandarle el mismo aviso dos veces queda mal. El
    // LinkedHashSet quita los duplicados y conserva el orden (proyecto, desarrollo,
    // implantacion), que es el que se ve en el log del modo simulado.
    //
    // Los responsables sin CORREO cargado se saltan: la columna es nullable justamente
    // porque eso es un caso normal y no un error.
    private List<String> destinatariosDe(SolNImplantacionEty solicitud) {
        List<MiniFormRespEty> responsables = new ArrayList<>();
        responsables.add(solicitud.getResponsableProyecto());
        responsables.add(solicitud.getResponsableDesarrollo());
        responsables.add(solicitud.getResponsableImplantacion());

        Set<String> direcciones = new LinkedHashSet<>();
        for (MiniFormRespEty responsable : responsables) {
            if (responsable == null) {
                continue;
            }
            String correo = responsable.getCorreo();
            if (correo != null && !correo.isBlank()) {
                direcciones.add(correo.trim());
            }
        }
        return List.copyOf(direcciones);
    }

    private static String fecha(LocalDateTime valor) {
        return valor == null ? "sin fecha" : FECHA.format(valor);
    }

    private static String texto(String valor) {
        return valor == null || valor.isBlank() ? "(sin dato)" : valor;
    }
}
