package org.example.comun.docx;

import org.example.comun.ReglaDeNegocioException;

import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamException;
import javax.xml.stream.XMLStreamReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * 🐯 Saca las filas de la PRIMERA tabla de un .docx, como listas de celdas en texto plano.
 *
 * SIN DEPENDENCIAS NUEVAS, y es deliberado: un .docx es un ZIP con XML adentro, asi que
 * alcanza con java.util.zip y el StAX del JDK. Meter Apache POI o docx4j significaria un
 * arbol de dependencias grande dentro del EAR, que es justo la parte fragil de este
 * proyecto (ver las "EAR constraints" de CLAUDE.md). Lo que se pierde es todo lo que no sea
 * texto de tabla -- formato, imagenes, celdas combinadas -- y para importar una grilla no
 * hace falta nada de eso.
 *
 * Lo que entra es un archivo subido por un usuario, asi que el parser va cerrado: sin DTD,
 * sin entidades externas y con tope de bytes descomprimidos.
 */
public final class LectorTablaDocx {
    private static final String DOCUMENTO_PRINCIPAL = "word/document.xml";

    /** Tope de XML descomprimido. Una plantilla de tabla real no pasa de unos cientos de KB. */
    private static final long MAXIMO_DESCOMPRIMIDO = 20L * 1024 * 1024;

    /** Corta importaciones absurdas antes de que lleguen a la base. */
    private static final int MAXIMO_FILAS = 2000;

    private LectorTablaDocx() {
    }

    /**
     * Devuelve las filas de la primera tabla: cada fila es la lista del texto de sus celdas,
     * en orden. La fila de encabezados viene incluida -- decidir si la primera fila es
     * encabezado es trabajo de quien llama, no de acá.
     */
    public static List<List<String>> leerPrimeraTabla(byte[] docx) {
        if (docx == null || docx.length == 0) {
            throw new ReglaDeNegocioException("El archivo está vacío");
        }
        byte[] xml = extraerDocumentXml(docx);
        return filasDe(xml);
    }

    private static byte[] extraerDocumentXml(byte[] docx) {
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(docx))) {
            ZipEntry entrada;
            while ((entrada = zip.getNextEntry()) != null) {
                if (!DOCUMENTO_PRINCIPAL.equals(entrada.getName())) {
                    zip.closeEntry();
                    continue;
                }
                return leerConTope(zip);
            }
        } catch (IOException e) {
            throw new ReglaDeNegocioException(
                    "El archivo no se puede leer como .docx: " + e.getMessage());
        }
        // Un .doc viejo o un .zip cualquiera entra por acá.
        throw new ReglaDeNegocioException(
                "El archivo no parece un .docx: no contiene " + DOCUMENTO_PRINCIPAL);
    }

    private static byte[] leerConTope(InputStream entrada) throws IOException {
        var salida = new java.io.ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        long total = 0;
        int leidos;
        while ((leidos = entrada.read(buffer)) != -1) {
            total += leidos;
            if (total > MAXIMO_DESCOMPRIMIDO) {
                throw new ReglaDeNegocioException("El documento interno del .docx es demasiado grande");
            }
            salida.write(buffer, 0, leidos);
        }
        return salida.toByteArray();
    }

    private static List<List<String>> filasDe(byte[] xml) {
        List<List<String>> filas = new ArrayList<>();
        XMLStreamReader lector = null;
        try {
            lector = fabricaSegura().createXMLStreamReader(new ByteArrayInputStream(xml));

            boolean dentroDeTabla = false;
            int profundidadTabla = 0;
            List<String> filaActual = null;
            StringBuilder celdaActual = null;

            while (lector.hasNext()) {
                int evento = lector.next();
                if (evento == XMLStreamConstants.START_ELEMENT) {
                    switch (lector.getLocalName()) {
                        case "tbl" -> {
                            profundidadTabla++;
                            // Solo la primera tabla de nivel 1. Una tabla anidada adentro de
                            // una celda se ignora entera: no es una fila de datos.
                            if (profundidadTabla == 1) dentroDeTabla = true;
                        }
                        case "tr" -> {
                            if (dentroDeTabla && profundidadTabla == 1) filaActual = new ArrayList<>();
                        }
                        case "tc" -> {
                            if (filaActual != null) celdaActual = new StringBuilder();
                        }
                        case "t" -> {
                            if (celdaActual != null) celdaActual.append(lector.getElementText());
                        }
                        // Un salto de linea dentro de una celda: separa, no concatena.
                        case "br", "cr" -> {
                            if (celdaActual != null && celdaActual.length() > 0) celdaActual.append(' ');
                        }
                        default -> { }
                    }
                } else if (evento == XMLStreamConstants.END_ELEMENT) {
                    switch (lector.getLocalName()) {
                        case "tc" -> {
                            if (filaActual != null && celdaActual != null) {
                                filaActual.add(celdaActual.toString().trim());
                                celdaActual = null;
                            }
                        }
                        case "tr" -> {
                            if (filaActual != null) {
                                filas.add(filaActual);
                                filaActual = null;
                                if (filas.size() > MAXIMO_FILAS) {
                                    throw new ReglaDeNegocioException(
                                            "La tabla tiene más de " + MAXIMO_FILAS + " filas");
                                }
                            }
                        }
                        case "tbl" -> {
                            profundidadTabla--;
                            // Terminó la primera tabla: lo que venga después no se mira.
                            if (profundidadTabla == 0 && dentroDeTabla) return filas;
                        }
                        default -> { }
                    }
                }
            }
        } catch (XMLStreamException e) {
            throw new ReglaDeNegocioException("El .docx tiene XML inválido: " + e.getMessage());
        } finally {
            cerrar(lector);
        }
        return filas;
    }

    /** Sin DTD ni entidades externas: el archivo viene de afuera (XXE / billion laughs). */
    private static XMLInputFactory fabricaSegura() {
        XMLInputFactory fabrica = XMLInputFactory.newFactory();
        fabrica.setProperty(XMLInputFactory.SUPPORT_DTD, Boolean.FALSE);
        fabrica.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, Boolean.FALSE);
        fabrica.setProperty(XMLInputFactory.IS_COALESCING, Boolean.TRUE);
        return fabrica;
    }

    private static void cerrar(XMLStreamReader lector) {
        if (lector == null) {
            return;
        }
        try {
            lector.close();
        } catch (XMLStreamException ignorado) {
            // Cerrar un lector ya agotado no agrega informacion.
        }
    }
}
