package org.example.general;

import jakarta.ws.rs.ApplicationPath;
import org.example.estaticos.rest.*;
import org.example.dinamicas.rest.SolNImplantacionController;
import org.example.dinamicas.rest.ImplantacionChecklistController;
import org.example.dinamicas.rest.ImplantacionChecklistTemplateController;
import org.example.dinamicas.rest.ImplantacionPruebaController;
import org.example.dinamicas.rest.ImplantacionDocumentoController;
import org.example.dinamicas.rest.ImplantacionAvisoVersionController;
import org.example.dinamicas.rest.ImplantacionVoBoController;
import org.example.dinamicas.rest.CorreosController;
import org.glassfish.jersey.server.ResourceConfig;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// El "controller de controllers": la puerta de entrada unica (@ApplicationPath("/api"))
// mas el registro EXPLICITO de que Controllers/Providers cuelgan de ella -- si una clase no
// pasa por register(), no se expone, aunque tenga @Path o @Provider. Mismo patron que
// ControllerRegistry en HelloJakarta-variante.
//
// La relacion va en un solo sentido: este registro conoce a cada Controller (los importa,
// los registra), pero ningun Controller conoce a este registro.
@ApplicationPath(ApplicationConfig.Endpoints.API)
public class ApplicationConfig extends ResourceConfig {

    // Constantes de path -- una sola fuente de verdad para cada "/algo". Una anotacion solo
    // acepta CONSTANTES DE COMPILACION como valor -- un "public static final String" cuenta
    // como tal.
    //
    // OJO: que una constante exista aca NUNCA decide si el endpoint esta activo -- eso lo
    // decide, y solo lo decide, REGISTRO_ACTIVO mas abajo.
    public static final class Endpoints {
        private Endpoints() {}

        public static final String API = "/api";

        // 🔗 CONTRATO DE PRODUCCION. Estos paths NO son de diseño propio: son los que el
        // portal real (proyectoDebut) ya expone, copiados tal cual para que el frontend sea
        // el mismo archivo en los dos proyectos y no haya que traducir nada al pasarlo.
        //
        // De ahi vienen tres cosas que si no, estarian mal:
        //   - el segmento "/v2", que el cliente arma aparte (API_BASE + V2 + ruta);
        //   - el camelCase en medio de paths con guiones, como "solicitudesImplChecklist";
        //   - que los paneles NO cuelguen de /solicitudes/{id}/... : son recursos de primer
        //     nivel y el id de la implantacion viaja en el CUERPO. Es menos REST, pero es
        //     lo que el front ya pide.
        public static final String V2 = "/v2";

        // Catalogos individuales. El front los declara (fetchEstado/fetchSistema/...) pero
        // hoy no los llama: le alcanza con el bundle de abajo.
        public static final String ESTADOS = V2 + "/estado";
        public static final String SISTEMAS = V2 + "/sistema";
        public static final String RESPONSABLES = V2 + "/responsable";
        public static final String AMBIENTES = V2 + "/ambientes";
        public static final String TIPOS_PRUEBA = V2 + "/tipoprueba";
        // 📋 PLANTILLAS DE CHECKLIST: el catalogo por el que se agrupan.
        public static final String TIPOS_ARQUITECTURA = V2 + "/tipoarquitectura";

        // La solicitud: listar, buscar por id, "/detalle" (con componentes), POST y PUT.
        public static final String SOLICITUDES = V2 + "/solicitudesImplantacion";

        // Los paneles, cada uno recurso de primer nivel (ver la nota de arriba).
        public static final String SOLICITUDES_CHECKLIST = V2 + "/solicitudesImplChecklist";
        public static final String SOLICITUDES_PRUEBAS = V2 + "/solicitudesNImplPruebas";
        public static final String SOLICITUDES_DOCUMENTO = V2 + "/solicitudesNImplDocumento";
        public static final String SOLICITUDES_AVISO_VERSIONES = V2 + "/solicitudesImplAvisoVersiones";
        public static final String SOLICITUDES_VOBO = V2 + "/solicitudesImplVOBO";

        // 📋 PLANTILLAS DE CHECKLIST: presets GLOBALES, no cuelgan de ninguna solicitud.
        public static final String PLANTILLAS_CHECKLIST = V2 + "/solicitudesImplChecklistTemplates";

        // 📧 CORREOS: el envio de avisos. Es el unico path que NO viene del contrato de
        // produccion -- proyectoDebut lo tiene como "/correos" con el mismo /v2 adelante,
        // asi que se copia esa forma para que el dia que el front se mude no haya que
        // traducir nada.
        public static final String CORREOS = V2 + "/correos";

        // El bundle de los 6 catalogos en una sola respuesta. En produccion se llama
        // "/catalogos" a secas, no "/catalogos-implantacion".
        public static final String CATALOGOS_IMPLANTACION = V2 + "/catalogos";

        // El propio directorio de endpoints activos (ver REGISTRO_ACTIVO/listEndpoints()
        // abajo, y EndpointsController.java).
        public static final String ENDPOINTS = "/endpoints";
    }

    // LA fuente de verdad de que esta activo: un path solo cuenta como "activo" si esta en
    // este mapa. register() (constructor) y listEndpoints() leen del MISMO mapa, asi que
    // "estar en la lista" y "estar registrado" son literalmente lo mismo.
    private static final Map<String, Class<?>> REGISTRO_ACTIVO = new LinkedHashMap<>();
    static {
        REGISTRO_ACTIVO.put(Endpoints.ESTADOS, MiniFormEstController.class);
        REGISTRO_ACTIVO.put(Endpoints.SISTEMAS, MiniFormSisController.class);
        REGISTRO_ACTIVO.put(Endpoints.RESPONSABLES, MiniFormRespController.class);
        REGISTRO_ACTIVO.put(Endpoints.AMBIENTES, MiniFormAmbController.class);
        REGISTRO_ACTIVO.put(Endpoints.TIPOS_PRUEBA, CatTipoPruebaController.class);
        REGISTRO_ACTIVO.put(Endpoints.TIPOS_ARQUITECTURA, CatTipoArquitecturaController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES, SolNImplantacionController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_CHECKLIST, ImplantacionChecklistController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_PRUEBAS, ImplantacionPruebaController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_DOCUMENTO, ImplantacionDocumentoController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_AVISO_VERSIONES, ImplantacionAvisoVersionController.class);
        REGISTRO_ACTIVO.put(Endpoints.SOLICITUDES_VOBO, ImplantacionVoBoController.class);
        REGISTRO_ACTIVO.put(Endpoints.PLANTILLAS_CHECKLIST, ImplantacionChecklistTemplateController.class);
        REGISTRO_ACTIVO.put(Endpoints.CATALOGOS_IMPLANTACION, CatalogosImplantacionController.class);
        REGISTRO_ACTIVO.put(Endpoints.CORREOS, CorreosController.class);
    }

    // Expuesto por EndpointsController (GET /api/endpoints) -- el front lo consume en
    // client.ts para saber, en tiempo real, que paths existen de verdad, en vez de confiar
    // solo en strings escritos a mano que se pueden desincronizar del backend real.
    public static List<String> listEndpoints() {
        return List.copyOf(REGISTRO_ACTIVO.keySet());
    }

    public ApplicationConfig() {
        // Controllers -- uno por entrada de REGISTRO_ACTIVO.
        REGISTRO_ACTIVO.values().forEach(this::register);
        // Providers -- mappers de excepcion transversales a todos los Controller, mas el
        // directorio de endpoints. No van en REGISTRO_ACTIVO: son infraestructura, no
        // recursos de dominio que el front mapee 1:1 con un fetchX().
        register(ReglaDeNegocioExceptionMapper.class);
        register(RecursoNoEncontradoExceptionMapper.class);
        register(ReferenciaInvalidaExceptionMapper.class);
        register(ValidationExceptionMapper.class);
        register(ExcepcionNoControladaMapper.class);
        register(EndpointsController.class);
    }
}
