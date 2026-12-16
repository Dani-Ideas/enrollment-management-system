package org.example.general;

import jakarta.ws.rs.ApplicationPath;
import org.example.estaticos.rest.*;
import org.example.dinamicas.rest.SolNImplantacionController;
import org.example.dinamicas.rest.ImplantacionChecklistController;
import org.example.dinamicas.rest.ImplantacionChecklistTemplateController;
import org.example.dinamicas.rest.ImplantacionPruebaController;
import org.example.dinamicas.rest.ImplantacionDocumentoController;
import org.example.dinamicas.rest.ImplantacionDocumentoImportacionController;
import org.example.dinamicas.rest.ImplantacionAvisoVersionController;
import org.example.dinamicas.rest.ImplantacionVoBoController;
import org.example.dinamicas.rest.ImplantacionVerificacionController;
import org.example.dinamicas.rest.PlantillaDocumentoWordController;
import org.example.dinamicas.rest.CorreosController;
import org.glassfish.jersey.server.ResourceConfig;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@ApplicationPath(ApplicationConfig.Endpoints.API)
public class ApplicationConfig extends ResourceConfig {
    public static final class Endpoints {
        private Endpoints() {}

        public static final String API = "/api";

        public static final String V2 = "/v2";

        public static final String ESTADOS = V2 + "/estado";
        public static final String SISTEMAS = V2 + "/sistema";
        public static final String RESPONSABLES = V2 + "/responsable";
        public static final String AMBIENTES = V2 + "/ambientes";
        public static final String TIPOS_PRUEBA = V2 + "/tipoprueba";
        // 📋 PLANTILLAS DE CHECKLIST: el catalogo por el que se agrupan.
        public static final String TIPOS_ARQUITECTURA = V2 + "/tipoarquitectura";

        // CAT_DOCUMENTO: el catalogo de documentos esperados en una importacion. Fuera del
        // bundle /v2/catalogos, que espeja campo por campo lo que manda produccion.
        public static final String CAT_DOCUMENTO = V2 + "/catDocumento";

        public static final String SOLICITUDES = V2 + "/solicitudesImplantacion";

        public static final String SOLICITUDES_CHECKLIST = V2 + "/solicitudesImplChecklist";
        public static final String SOLICITUDES_PRUEBAS = V2 + "/solicitudesNImplPruebas";
        public static final String SOLICITUDES_DOCUMENTO = V2 + "/solicitudesNImplDocumento";
        public static final String SOLICITUDES_AVISO_VERSIONES = V2 + "/solicitudesImplAvisoVersiones";
        public static final String SOLICITUDES_VOBO = V2 + "/solicitudesImplVOBO";

        // ⭐ LECTURA DE LA VERIFICACION, SOLO GET: checklist + pruebas + documento + aviso
        // + Vo.Bo. de una solicitud, en un viaje. Existe porque el GET de cada panel es por
        // id de FILA, no por solicitud, asi que no habia otra forma de saber que tiene
        // guardado una solicitud que se abre para editar.
        //
        // ❗ TENIA TAMBIEN UN POST Y UN PUT -- el envio agregado, los cuatro paneles en un
        //    cuerpo -- y se sacaron: cada paso del wizard se guarda solo, contra la ruta de
        //    su panel, con su propio boton. No reintroducirlos: la pantalla no los llama.
        //
        // ❗ NO es del contrato de produccion. Es la segunda ruta propia del proyecto,
        //    junto con /v2/correos. Las cinco rutas por panel de arriba siguen vivas y sin
        //    cambios.
        public static final String SOLICITUDES_VERIFICACION = V2 + "/solicitudesImplVerificacion";

        // La grilla de documentos importada desde Word, y la plantilla .docx que se descarga.
        public static final String SOLICITUDES_DOCUMENTO_IMPORTACION =
                V2 + "/solicitudesImplDocumentoImportacion";
        public static final String PLANTILLA_DOCUMENTO_WORD = V2 + "/plantillaDocumentoWord";

        // 📋 PLANTILLAS DE CHECKLIST: presets GLOBALES, no cuelgan de ninguna solicitud.
        public static final String PLANTILLAS_CHECKLIST = V2 + "/solicitudesImplChecklistTemplates";

        // 📧 CORREOS: el envio de avisos.
        public static final String CORREOS = V2 + "/correos";

        public static final String CATALOGOS_IMPLANTACION = V2 + "/catalogos";

        public static final String ENDPOINTS = "/endpoints";
    }

    private static final Map<String, Class<?>> REGISTRO_ACTIVO = new LinkedHashMap<>();
    static {
        REGISTRO_ACTIVO.put(Endpoints.ESTADOS, MiniFormEstController.class);
        REGISTRO_ACTIVO.put(Endpoints.SISTEMAS, MiniFormSisController.class);
        REGISTRO_ACTIVO.put(Endpoints.RESPONSABLES, MiniFormRespController.class);
        REGISTRO_ACTIVO.put(Endpoints.AMBIENTES, MiniFormAmbController.class);
        REGISTRO_ACTIVO.put(Endpoints.TIPOS_PRUEBA, CatTipoPruebaController.class);
        REGISTRO_ACTIVO.put(Endpoints.TIPOS_ARQUITECTURA, CatTipoArquitecturaController.class);
        REGISTRO_ACTIVO.put(Endpoints.CAT_DOCUMENTO, CatDocumentoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES, SolNImplantacionController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_CHECKLIST, ImplantacionChecklistController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_PRUEBAS, ImplantacionPruebaController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_DOCUMENTO, ImplantacionDocumentoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_AVISO_VERSIONES, ImplantacionAvisoVersionController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_VOBO, ImplantacionVoBoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_VERIFICACION, ImplantacionVerificacionController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_DOCUMENTO_IMPORTACION,
                ImplantacionDocumentoImportacionController.class);
        REGISTRO_ACTIVO.put(Endpoints.PLANTILLA_DOCUMENTO_WORD, PlantillaDocumentoWordController.class);
        REGISTRO_ACTIVO.put(Endpoints.PLANTILLAS_CHECKLIST, ImplantacionChecklistTemplateController.class);
        REGISTRO_ACTIVO.put(Endpoints.CATALOGOS_IMPLANTACION, CatalogosImplantacionController.class);
        REGISTRO_ACTIVO.put(Endpoints.CORREOS, CorreosController.class);
    }

    public static List<String> listEndpoints() {
        return List.copyOf(REGISTRO_ACTIVO.keySet());
    }

    public ApplicationConfig() {
        REGISTRO_ACTIVO.values().forEach(this::register);
        register(ReglaDeNegocioExceptionMapper.class);
        register(RecursoNoEncontradoExceptionMapper.class);
        register(ReferenciaInvalidaExceptionMapper.class);
        register(ValidationExceptionMapper.class);
        register(ExcepcionNoControladaMapper.class);
        register(EndpointsController.class);
    }
}
