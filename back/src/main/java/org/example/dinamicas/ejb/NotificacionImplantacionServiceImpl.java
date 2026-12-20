package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.FormatosJson;
import org.example.comun.correo.ConstanteCorreo;
import org.example.comun.correo.CorreoDto;
import org.example.comun.correo.ParametrosCorreo;
import org.example.comun.correo.ResultadoCorreo;
import org.example.comun.correo.TransmisionService;
import org.example.dinamicas.correo.TemplateImplantacion;
import org.example.dinamicas.correo.TemplateImplantacion.ContextoPaso;
import org.example.dinamicas.correo.TemplateImplantacion.ContextoSolicitud;
import org.example.dinamicas.correo.TemplateImplantacion.PlantillaId;
import org.example.dinamicas.dto.NotificacionImplantacionDto;
import org.example.dinamicas.dto.NotificacionImplantacionRequestDto;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.NotificacionImplantacionService;
import org.example.estaticos.model.MiniFormRespEty;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.logging.Logger;

// 📧 Quien junta las tres piezas del aviso: el CONTEXTO (de la solicitud y del paso), el TEXTO
// (TemplateImplantacion) y los DESTINATARIOS, y se lo entrega a TransmisionService.
@Stateless
public class NotificacionImplantacionServiceImpl implements NotificacionImplantacionService {
    private static final Logger LOG = Logger.getLogger(NotificacionImplantacionServiceImpl.class.getName());

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern(FormatosJson.FECHA_HORA);

    private static final String SEPARADORES = "[,;]";

    @Inject
    private SolNImplantacionRepository solicitudRepository;

    @Inject
    private TransmisionService transmisionService;

    @Inject
    private ParametrosCorreo parametros;

    @Override
    public NotificacionImplantacionDto generarCorreoImplantacion(NotificacionImplantacionRequestDto request) {
        Optional<SolNImplantacionEty> solicitud = request.solicitudId() == null
                ? Optional.empty()
                : solicitudRepository.findById(request.solicitudId());

        PlantillaId plantilla = PlantillaId.desde(request.plantilla());
        ContextoSolicitud contexto = solicitud.map(this::contextoDe).orElseGet(() -> contextoDe(request));
        ContextoPaso paso = pasoDe(request);

        String asunto = elegido(request.asunto(), () -> TemplateImplantacion.generarAsunto(plantilla, contexto, paso));
        String cuerpo = elegido(request.cuerpo(), () -> TemplateImplantacion.generarCuerpo(plantilla, contexto, paso));

        List<String> autorizadas = direccionesAutorizadas(solicitud.orElse(null));
        List<String> pedidas = separar(request.para());

        List<String> destinatarios;
        int descartadas = 0;
        boolean sinListaConfigurada = autorizadas.isEmpty() && !pedidas.isEmpty();
        if (pedidas.isEmpty()) {
            destinatarios = autorizadas;
        } else if (sinListaConfigurada) {
            LOG.warning(() -> "No hay ninguna dirección autorizada configurada"
                    + " (MINIFORMRESP.CORREO vacío y sin recurso " + ConstanteCorreo.IMPLANTACION_DESTINATARIOS
                    + "): se acepta lo que pidió el cliente -> " + pedidas);
            destinatarios = pedidas;
        } else {
            destinatarios = filtrarAutorizadas(pedidas, autorizadas);
            descartadas = pedidas.size() - destinatarios.size();
        }

        CorreoDto correo = new CorreoDto();
        correo.setAsunto(asunto);
        correo.setCuerpoMensaje(cuerpo);
        correo.setTo(destinatarios);
        correo.setCc(parametros.consultaLista(ConstanteCorreo.IMPLANTACION_CC));

        ResultadoCorreo resultado = transmisionService.enviarEmail(correo, ConstanteCorreo.IMPLANTACION_HABILITADO);

        String mensaje = resultado.detalle();
        if (sinListaConfigurada) {
            mensaje = mensaje + " Ojo: no hay lista de destinatarios autorizados configurada"
                    + " (MINIFORMRESP.CORREO está vacío), así que se usó la dirección que escribiste.";
        }
        if (descartadas > 0) {
            mensaje = mensaje + " Se descartaron " + descartadas + " dirección(es) no autorizada(s).";
        }

        return new NotificacionImplantacionDto(
                resultado.enviado(),
                resultado.simulado(),
                resultado.fallo(),
                mensaje,
                request.solicitudId(),
                asunto,
                resultado.destinatarios());
    }

    @Override
    public void avisarAlta(SolNImplantacionEty solicitud) {
        if (solicitud == null) {
            return;
        }
        ContextoPaso paso = new ContextoPaso(
                "confirmar-creacion",
                "Alta de la solicitud",
                "La solicitud quedó dada de alta.",
                List.of(),
                List.of("Cargar checklist, pruebas y documentación para el Vo.Bo."));

        enviarEnSegundoPlano(PlantillaId.AVISO, solicitud, paso);
    }

    @Override
    public void avisarVoBoCompleto(SolNImplantacionEty solicitud) {
        if (solicitud == null) {
            return;
        }
        ImplantacionVoBoEty voBo = solicitud.getVoBo();
        ContextoPaso paso = new ContextoPaso(
                "vobo",
                "Visto bueno (Vo.Bo.)",
                "El Vo.Bo. quedó completo: la implantación puede programarse.",
                List.of(
                        "Estado del Vo.Bo.:",
                        "  - Checklist: " + marca(voBo != null && voBo.isChecklist()),
                        "  - Pruebas: " + marca(voBo != null && voBo.isPruebas()),
                        "  - Documentación: " + marca(voBo != null && voBo.isDocumentacion())),
                List.of());

        enviarEnSegundoPlano(PlantillaId.DETALLE, solicitud, paso);
    }

    private void enviarEnSegundoPlano(PlantillaId plantilla, SolNImplantacionEty solicitud, ContextoPaso paso) {
        ContextoSolicitud contexto = contextoDe(solicitud);
        List<String> destinatarios = direccionesAutorizadas(solicitud);

        CorreoDto correo = new CorreoDto();
        correo.setAsunto(TemplateImplantacion.generarAsunto(plantilla, contexto, paso));
        correo.setCuerpoMensaje(TemplateImplantacion.generarCuerpo(plantilla, contexto, paso));
        correo.setTo(destinatarios);
        correo.setCc(parametros.consultaLista(ConstanteCorreo.IMPLANTACION_CC));

        transmisionService.enviarEnSegundoPlano(correo, ConstanteCorreo.IMPLANTACION_HABILITADO);
    }

    private ContextoSolicitud contextoDe(SolNImplantacionEty s) {
        return new ContextoSolicitud(
                s.getId(),
                s.getProyecto(),
                s.getVersion(),
                s.getSistema() == null ? "" : s.getSistema().getNombre(),
                s.getAmbiente() == null ? "" : s.getAmbiente().getNombre(),
                s.getEstado() == null ? "" : s.getEstado().getEstado(),
                s.getDescripcion(),
                fecha(s.getFechaImplantacionPlanteada()),
                fecha(s.getFechaImplantacionReal()),
                nombre(s.getResponsableProyecto()),
                nombre(s.getResponsableDesarrollo()),
                nombre(s.getResponsableImplantacion()));
    }

    private ContextoSolicitud contextoDe(NotificacionImplantacionRequestDto r) {
        return new ContextoSolicitud(
                r.solicitudId(),
                r.proyecto(),
                r.version(),
                r.sistema(),
                r.ambiente(),
                r.estado(),
                r.descripcion(),
                r.fechaPlanteada(),
                r.fechaReal(),
                r.responsableProyecto(),
                r.responsableDesarrollo(),
                r.responsableImplantacion());
    }

    private ContextoPaso pasoDe(NotificacionImplantacionRequestDto r) {
        return new ContextoPaso(
                r.paso(),
                r.tituloPaso() == null || r.tituloPaso().isBlank() ? "Aviso de la solicitud" : r.tituloPaso(),
                r.resumenPaso() == null ? "" : r.resumenPaso(),
                r.detalles(),
                r.pendientes());
    }

    private List<String> direccionesAutorizadas(SolNImplantacionEty solicitud) {
        Set<String> direcciones = new LinkedHashSet<>();
        if (solicitud != null) {
            agregar(direcciones, solicitud.getResponsableProyecto());
            agregar(direcciones, solicitud.getResponsableDesarrollo());
            agregar(direcciones, solicitud.getResponsableImplantacion());
        }
        direcciones.addAll(parametros.consultaLista(ConstanteCorreo.IMPLANTACION_DESTINATARIOS));
        return List.copyOf(direcciones);
    }

    private void agregar(Set<String> direcciones, MiniFormRespEty responsable) {
        if (responsable != null && responsable.getCorreo() != null && !responsable.getCorreo().isBlank()) {
            direcciones.add(responsable.getCorreo().trim());
        }
    }

    private List<String> filtrarAutorizadas(List<String> pedidas, List<String> autorizadas) {
        if (pedidas.isEmpty()) {
            return autorizadas;
        }
        List<String> aceptadas = new ArrayList<>();
        for (String pedida : pedidas) {
            for (String autorizada : autorizadas) {
                if (autorizada.equalsIgnoreCase(pedida)) {
                    aceptadas.add(autorizada);
                    break;
                }
            }
        }
        List<String> rechazadas = new ArrayList<>(pedidas);
        rechazadas.removeIf(p -> aceptadas.stream().anyMatch(a -> a.equalsIgnoreCase(p)));
        if (!rechazadas.isEmpty()) {
            LOG.warning(() -> "Direcciones no autorizadas, se descartan: " + rechazadas);
        }
        return List.copyOf(aceptadas);
    }

    private List<String> separar(String lista) {
        if (lista == null || lista.isBlank()) {
            return List.of();
        }
        List<String> direcciones = new ArrayList<>();
        for (String parte : lista.split(SEPARADORES)) {
            String direccion = parte.trim();
            if (!direccion.isEmpty()) {
                direcciones.add(direccion);
            }
        }
        return List.copyOf(direcciones);
    }

    private static String elegido(String delUsuario, java.util.function.Supplier<String> deLaPlantilla) {
        return delUsuario == null || delUsuario.isBlank() ? deLaPlantilla.get() : delUsuario;
    }

    private static String nombre(MiniFormRespEty responsable) {
        return responsable == null ? "" : responsable.getNombreLargo();
    }

    private static String fecha(LocalDateTime valor) {
        return valor == null ? "" : FECHA.format(valor);
    }

    private static String marca(boolean listo) {
        return listo ? "completo" : "pendiente";
    }
}
