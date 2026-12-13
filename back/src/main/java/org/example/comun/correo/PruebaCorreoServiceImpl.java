package org.example.comun.correo;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;

import java.util.logging.Logger;

// ⭐ PRUEBA DE CORREO -- la implementacion. Son veinte lineas y esa es toda la gracia.
//
// No resuelve destinatarios: deja el CorreoDto SIN "to" y deja que el autoenvio de
// TransmisionServiceImpl lo dirija al propio remitente. Asi el emisor y el receptor son el
// mismo, que es justo lo que se pidio, y de paso se prueba el autoenvio mismo.
//
// Todo lo que decide queda escrito en el log de GlassFish con el prefijo [CORREO-PRUEBA]:
// cuando algo no llega, el servidor es el unico que vio el camino completo.
@Stateless
public class PruebaCorreoServiceImpl implements PruebaCorreoService {

    private static final Logger LOG = Logger.getLogger(PruebaCorreoServiceImpl.class.getName());

    @Inject
    private TransmisionService transmisionService;

    @Inject
    private ParametrosCorreo parametros;

    @Override
    public CorreoPruebaDto.Respuesta enviarPrueba(CorreoPruebaDto.Peticion peticion) {
        LOG.info(() -> "[CORREO-PRUEBA] 1/4 pedido recibido del front: " + descripcion(peticion));

        String remitente = parametros.consultaValorString(ConstanteCorreo.REMITENTE_CORREO);
        LOG.info(() -> "[CORREO-PRUEBA] 2/4 remitente configurado (" + ConstanteCorreo.REMITENTE_CORREO
                + "): " + (remitente == null ? "NO HAY -> lo pone el emisor por defecto" : remitente));

        CorreoDto correo = new CorreoDto();
        correo.setAsunto(CorreoPruebaDto.ASUNTO);
        correo.setCuerpoMensaje(cuerpo(peticion));
        // Sin destinatarios A PROPOSITO: el emisor lo autoenvia al remitente.
        LOG.info("[CORREO-PRUEBA] 3/4 mensaje armado sin destinatarios: se autoenvia al remitente.");

        ResultadoCorreo resultado = transmisionService.enviarEmail(
                correo, ConstanteCorreo.IMPLANTACION_HABILITADO);

        LOG.info(() -> "[CORREO-PRUEBA] 4/4 resultado " + resultado.estado()
                + " | destinatarios=" + resultado.destinatarios()
                + " | detalle=" + resultado.detalle());

        return new CorreoPruebaDto.Respuesta(
                resultado.enviado(),
                resultado.simulado(),
                resultado.fallo(),
                resultado.detalle(),
                CorreoPruebaDto.ASUNTO,
                resultado.destinatarios());
    }

    // El cuerpo fijo, y debajo lo que haya mandado el front. Si no mando nada, va solo el
    // texto: el correo tiene que poder salir con el pedido vacio.
    private String cuerpo(CorreoPruebaDto.Peticion p) {
        if (p == null || p.vacia()) {
            return CorreoPruebaDto.CUERPO;
        }
        StringBuilder sb = new StringBuilder(CorreoPruebaDto.CUERPO);
        sb.append("\n\nDatos que mandó la pantalla:");
        agregar(sb, "Pantalla", p.pantalla());
        agregar(sb, "Paso", p.paso());
        agregar(sb, "Solicitud", p.solicitudId() == null ? "" : String.valueOf(p.solicitudId()));
        agregar(sb, "Nota", p.nota());
        return sb.toString();
    }

    private void agregar(StringBuilder sb, String etiqueta, String valor) {
        if (valor != null && !valor.isBlank()) {
            sb.append("\n  - ").append(etiqueta).append(": ").append(valor);
        }
    }

    private String descripcion(CorreoPruebaDto.Peticion p) {
        if (p == null) {
            return "(cuerpo vacio)";
        }
        return "pantalla=" + p.pantalla() + " paso=" + p.paso()
                + " solicitudId=" + p.solicitudId() + " nota=" + p.nota();
    }
}
