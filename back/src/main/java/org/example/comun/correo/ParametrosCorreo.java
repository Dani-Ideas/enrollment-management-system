package org.example.comun.correo;

import jakarta.ejb.Stateless;
import jakarta.mail.Session;
import javax.naming.InitialContext;
import javax.naming.NamingException;

import java.util.ArrayList;
import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;

@Stateless
public class ParametrosCorreo {
    private static final Logger LOG = Logger.getLogger(ParametrosCorreo.class.getName());

    private static final String SEPARADOR = ";";

    public Session sesion() {
        Object recurso = buscar(ConstanteCorreo.SESION_MAIL);
        if (recurso == null) {
            return null;
        }
        if (recurso instanceof Session sesion) {
            return sesion;
        }
        LOG.warning(() -> "El recurso " + ConstanteCorreo.SESION_MAIL
                + " existe pero no es una jakarta.mail.Session: " + recurso.getClass().getName());
        return null;
    }

    public String consultaValorString(String nombre) {
        Object valor = buscar(nombre);
        if (valor == null) {
            return null;
        }
        String texto = String.valueOf(valor).trim();
        return texto.isEmpty() ? null : texto;
    }

    public List<String> consultaLista(String nombre) {
        String valor = consultaValorString(nombre);
        if (valor == null) {
            return List.of();
        }
        List<String> direcciones = new ArrayList<>();
        for (String parte : valor.split(SEPARADOR)) {
            String direccion = parte.trim();
            if (!direccion.isEmpty()) {
                direcciones.add(direccion);
            }
        }
        return List.copyOf(direcciones);
    }

    public boolean consultaValorBoolean(String nombre, boolean porDefecto) {
        Object valor = buscar(nombre);
        if (valor == null) {
            return porDefecto;
        }
        if (valor instanceof Boolean bandera) {
            return bandera;
        }
        return Boolean.parseBoolean(String.valueOf(valor).trim());
    }

    private Object buscar(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            return null;
        }
        try {
            return new InitialContext().lookup(nombre);
        } catch (NamingException e) {
            LOG.fine(() -> "No existe el recurso " + nombre + ": se usa el valor por defecto.");
            return null;
        } catch (RuntimeException e) {
            LOG.log(Level.WARNING, "Fallo el lookup de " + nombre, e);
            return null;
        }
    }
}
