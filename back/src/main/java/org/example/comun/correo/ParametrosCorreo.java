package org.example.comun.correo;

import jakarta.ejb.Stateless;
import jakarta.mail.Session;
import javax.naming.InitialContext;
import javax.naming.NamingException;

import java.util.ArrayList;
import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;

// De donde sale la configuracion del correo. Es el equivalente de ParametroService de
// proyectoDebut (consultaValorString / consultaValorBoolean), con la misma forma de uso,
// pero leyendo RECURSOS DE GLASSFISH por JNDI en vez de filas de CAT_PARAMETRO.
//
// Tres reglas, y las tres son a proposito:
//
//   1. NADA se cachea. Un lookup JNDI es barato, y asi apagar el envio
//      (set correo/implantacionHabilitado=false) tiene efecto al instante, sin redespliegue.
//   2. Un recurso que NO EXISTE devuelve null / el default, nunca una excepcion. Es lo que
//      permite el modo simulado: en desarrollo no hay ningun recurso creado y la aplicacion
//      igual despliega y funciona.
//   3. Por eso mismo la Session se busca A MANO y no se inyecta con
//      @Resource(lookup = "mail/proyectoDebut"): con la inyeccion, GlassFish rechaza el
//      DESPLIEGUE ENTERO si el recurso no existe.
//
// Los comandos asadmin que crean cada recurso estan en DOCUMENTATION/correo-implantacion.md.
@Stateless
public class ParametrosCorreo {

    private static final Logger LOG = Logger.getLogger(ParametrosCorreo.class.getName());

    // El separador de las listas de direcciones. Es el de proyectoDebut: alla los
    // parametros MENSAJERIA_* guardan "uno@dom;otro@dom" en una sola columna.
    private static final String SEPARADOR = ";";

    // El recurso JavaMail, o null si no esta creado (-> modo simulado).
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

    // El valor de un recurso de texto, o null si no existe o esta vacio.
    public String consultaValorString(String nombre) {
        Object valor = buscar(nombre);
        if (valor == null) {
            return null;
        }
        String texto = String.valueOf(valor).trim();
        return texto.isEmpty() ? null : texto;
    }

    // Una lista de direcciones separadas por ";". Lista vacia si el recurso no existe.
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

    // Una bandera. El default se aplica cuando el recurso NO EXISTE, que es el caso normal
    // en desarrollo; con el recurso creado manda lo que diga el recurso.
    //
    // Acepta tanto un recurso de tipo java.lang.Boolean como uno de texto con "true":
    // asadmin crea los dos con la misma factory y es facil equivocarse de --restype.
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
            // No es un error: el recurso puede no estar creado todavia. FINE para no
            // ensuciar el log en cada envio.
            LOG.fine(() -> "No existe el recurso " + nombre + ": se usa el valor por defecto.");
            return null;
        } catch (RuntimeException e) {
            LOG.log(Level.WARNING, "Fallo el lookup de " + nombre, e);
            return null;
        }
    }
}
