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

// 📧 Quien junta las tres piezas del aviso: el CONTEXTO (de la solicitud y del paso), el
// TEXTO (TemplateImplantacion) y los DESTINATARIOS, y se lo entrega a TransmisionService.
//
// DE DONDE SALEN LOS DESTINATARIOS -- la parte que importa
// ========================================================
//
// El front NO decide a quien le llega el correo. Manda un "para" como PEDIDO, y de ese
// pedido solo sobrevive lo que ya estaba autorizado:
//
//   autorizadas = MINIFORMRESP.CORREO de los tres responsables de la solicitud
//               + la lista del recurso correo/implantacionDestinatarios (si existe)
//
//   si el pedido viene vacio -> se manda a todas las autorizadas;
//   si trae direcciones      -> se manda solo a las que estan en autorizadas, y las otras
//                               se descartan avisando (quedan en el log y en la respuesta).
//
// ⚠️ LA EXCEPCION, y es importante entender cuando aplica: si NO HAY NINGUNA direccion
// autorizada -- ni correos en MINIFORMRESP ni el recurso correo/implantacionDestinatarios --
// entonces se acepta lo que escribio el usuario, con un WARNING en el log.
//
// No es una puerta trasera: es que en ese estado la lista no esta protegiendo nada, porque
// no hay nada configurado. Sin esto, un entorno recien levantado no puede mandar NI UN
// correo hasta que alguien corra el UPDATE, y el sintoma es "escribi una direccion y me
// dijo que no habia destinatarios", que es exactamente lo que no se entiende.
//
// En cuanto exista UNA sola direccion autorizada (que en produccion siempre pasa: los
// responsables tienen correo), el filtro estricto vuelve a aplicar.
//
// Es la recomendacion de proyectoDebut (alla los destinatarios salen de los parametros
// MENSAJERIA_* y el front no los elige nunca) adaptada a que aca cada solicitud tiene sus
// propios responsables. Sin esto, cualquiera que llegue al endpoint puede mandarse el
// detalle de una implantacion a una direccion de afuera.
@Stateless
public class NotificacionImplantacionServiceImpl implements NotificacionImplantacionService {

    private static final Logger LOG = Logger.getLogger(NotificacionImplantacionServiceImpl.class.getName());

    // Las fechas se muestran como las manda y las lee el front: "dd/MM/yyyy HH:mm:ss".
    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern(FormatosJson.FECHA_HORA);

    // El front manda "uno@dom.com, otro@dom.com"; proyectoDebut guarda sus listas con ";".
    // Se aceptan los dos.
    private static final String SEPARADORES = "[,;]";

    @Inject
    private SolNImplantacionRepository solicitudRepository;

    @Inject
    private TransmisionService transmisionService;

    @Inject
    private ParametrosCorreo parametros;

    // ------------------------------------------------------------------------
    // 1. El correo que pide el usuario desde el wizard
    // ------------------------------------------------------------------------

    @Override
    public NotificacionImplantacionDto generarCorreoImplantacion(NotificacionImplantacionRequestDto request) {
        // La solicitud, si existe. Es la fuente de verdad del texto y la UNICA de los
        // destinatarios. Puede no existir: el wizard deja preparar el correo del alta
        // antes de confirmarla.
        Optional<SolNImplantacionEty> solicitud = request.solicitudId() == null
                ? Optional.empty()
                : solicitudRepository.findById(request.solicitudId());

        PlantillaId plantilla = PlantillaId.desde(request.plantilla());
        ContextoSolicitud contexto = solicitud.map(this::contextoDe).orElseGet(() -> contextoDe(request));
        ContextoPaso paso = pasoDe(request);

        // asunto y cuerpo: lo que el usuario edito en pantalla si lo mando; si no, los
        // arma el servidor. Las dos formas usan la MISMA plantilla, asi que el correo sale
        // igual con front nuevo (que manda el borrador) y con front viejo (que no).
        String asunto = elegido(request.asunto(), () -> TemplateImplantacion.generarAsunto(plantilla, contexto, paso));
        String cuerpo = elegido(request.cuerpo(), () -> TemplateImplantacion.generarCuerpo(plantilla, contexto, paso));

        List<String> autorizadas = direccionesAutorizadas(solicitud.orElse(null));
        List<String> pedidas = separar(request.para());

        List<String> destinatarios;
        int descartadas = 0;
        boolean sinListaConfigurada = autorizadas.isEmpty() && !pedidas.isEmpty();
        if (pedidas.isEmpty()) {
            // La pantalla no pidio a nadie: van los de la configuracion, que es como
            // funciona proyectoDebut (la lista sale de CAT_PARAMETRO, nunca del cliente).
            // Si tampoco hay configuracion, esto queda vacio y el emisor lo autoenvia al
            // remitente -- ver TransmisionServiceImpl.enviarEmail, paso 3.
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
            // Que se vea en pantalla, no solo en el log: el correo salio, pero el servidor
            // esta sin configurar y por eso acepto una direccion escrita a mano.
            mensaje = mensaje + " Ojo: no hay lista de destinatarios autorizados configurada"
                    + " (MINIFORMRESP.CORREO está vacío), así que se usó la dirección que escribiste.";
        }
        if (descartadas > 0) {
            // Explicito a proposito: el usuario escribio direcciones y tiene que saber que
            // no salieron, en vez de suponer que llegaron.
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

    // ------------------------------------------------------------------------
    // 2. Los avisos que dispara el backend al guardar
    // ------------------------------------------------------------------------

    // El alta. Mismo texto que correosDeCreacion() en el front, por la plantilla AVISO.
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

    // El Vo.Bo. completo: checklist, pruebas y documentacion verificadas. Va con DETALLE
    // porque es el aviso con el que se programa la implantacion y conviene que lleve el
    // estado completo, igual que correosDeVoBo() en el front.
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

    // El armado del correo pasa ACA, en la transaccion de quien llamo: el texto y los
    // destinatarios se leen de la entidad y sus relaciones son LAZY. Lo unico que queda
    // para el hilo asincrono es hablar con el SMTP.
    private void enviarEnSegundoPlano(PlantillaId plantilla, SolNImplantacionEty solicitud, ContextoPaso paso) {
        ContextoSolicitud contexto = contextoDe(solicitud);
        // Puede venir vacia (responsables sin CORREO cargado). NO se aborta por eso: el
        // emisor autoenvia el aviso al remitente, asi que el correo sale igual y se ve en
        // una bandeja en vez de solo en el log. Ver TransmisionServiceImpl.enviarEmail.
        List<String> destinatarios = direccionesAutorizadas(solicitud);

        CorreoDto correo = new CorreoDto();
        correo.setAsunto(TemplateImplantacion.generarAsunto(plantilla, contexto, paso));
        correo.setCuerpoMensaje(TemplateImplantacion.generarCuerpo(plantilla, contexto, paso));
        correo.setTo(destinatarios);
        correo.setCc(parametros.consultaLista(ConstanteCorreo.IMPLANTACION_CC));

        transmisionService.enviarEnSegundoPlano(correo, ConstanteCorreo.IMPLANTACION_HABILITADO);
    }

    // ------------------------------------------------------------------------
    // Contextos
    // ------------------------------------------------------------------------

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

    // Solo para el correo del alta sin confirmar: la solicitud no existe todavia, asi que
    // lo unico que hay son los datos que el front tiene en pantalla.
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

    // ------------------------------------------------------------------------
    // Destinatarios
    // ------------------------------------------------------------------------

    // Los tres responsables de la solicitud mas la lista autorizada del servidor, SIN
    // REPETIR: en varias solicitudes la misma persona ocupa dos roles, y mandarle el mismo
    // aviso dos veces queda mal. El LinkedHashSet quita duplicados y conserva el orden
    // (proyecto, desarrollo, implantacion), que es el que se ve en el log.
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
        // Un responsable sin CORREO se saltea: la columna es nullable justamente porque ese
        // es un caso normal y no un error.
        if (responsable != null && responsable.getCorreo() != null && !responsable.getCorreo().isBlank()) {
            direcciones.add(responsable.getCorreo().trim());
        }
    }

    // Comparacion sin distinguir mayusculas: la parte de dominio de una direccion no las
    // distingue, y el usuario escribe como quiere.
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

    // ------------------------------------------------------------------------
    // Utilidades
    // ------------------------------------------------------------------------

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
