package org.example.general;

import jakarta.ws.rs.ApplicationPath;
import org.example.estaticos.rest.*;
import org.example.dinamicas.rest.SolNImplantacionController;
import org.example.dinamicas.rest.SolNImplantacionResultadoController;
import org.example.dinamicas.rest.ImplantacionChecklistController;
import org.example.dinamicas.rest.SolRImplantacionChecklistTemplateController;
import org.example.dinamicas.rest.ImplantacionPruebaController;
import org.example.dinamicas.rest.ImplantacionDocumentoController;
import org.example.dinamicas.rest.SolRImplantacionDocumentoController;
import org.example.dinamicas.rest.ImplantacionAvisoVersionController;
import org.example.dinamicas.rest.ImplantacionVoBoController;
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
        public static final String CAT_DOCUMENTO = V2 + "/catDocumento";
        public static final String SOLICITUDES = V2 + "/solicitudesImplantacion";
        public static final String SOLICITUDES_CHECKLIST = V2 + "/solicitudesImplChecklist";
        public static final String SOLICITUDES_PRUEBAS = V2 + "/solicitudesNImplPruebas";
        public static final String SOLICITUDES_RESULTADO = V2 + "/solicitudesImplResultado";
        public static final String SOLICITUDES_DOCUMENTO = V2 + "/solicitudesNImplDocumento";
        public static final String SOLICITUDES_AVISO_VERSIONES = V2 + "/solicitudesImplAvisoVersiones";
        public static final String SOLICITUDES_VOBO = V2 + "/solicitudesImplVOBO";

        public static final String SOLICITUDES_DOCUMENTO_IMPORTACION =
                V2 + "/solRImplantacionDocumento";

        // 📋 PLANTILLAS DE CHECKLIST: presets GLOBALES, no cuelgan de ninguna solicitud.
        public static final String PLANTILLAS_CHECKLIST = V2 + "/solicitudesImplChecklistTemplates";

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
        // 🪓 Slice de resultado.
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_RESULTADO,
                SolNImplantacionResultadoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_DOCUMENTO, ImplantacionDocumentoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_AVISO_VERSIONES, ImplantacionAvisoVersionController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_VOBO, ImplantacionVoBoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_DOCUMENTO_IMPORTACION,
                SolRImplantacionDocumentoController.class);
        REGISTRO_ACTIVO.put(Endpoints.PLANTILLAS_CHECKLIST, SolRImplantacionChecklistTemplateController.class);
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
