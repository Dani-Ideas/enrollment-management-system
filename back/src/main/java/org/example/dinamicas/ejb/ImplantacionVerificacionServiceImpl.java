package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReferenciaInvalidaException;
import org.example.dinamicas.dto.ImplantacionAvisoVersionDto;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionDocumentoDto;
import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionVerificacionDto;
import org.example.dinamicas.dto.ImplantacionVerificacionRequestDto;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionAvisoVersionService;
import org.example.dinamicas.service.ImplantacionChecklistService;
import org.example.dinamicas.service.ImplantacionDocumentoService;
import org.example.dinamicas.service.ImplantacionPruebaService;
import org.example.dinamicas.service.ImplantacionVerificacionService;
import org.example.dinamicas.service.ImplantacionVoBoService;

import java.util.List;

// ⭐ ORQUESTADOR, NO PERSISTIDOR.
//
// No tiene ni un repositorio de panel inyectado a proposito -- salvo el de la solicitud,
// para verificar el padre una sola vez. Cada tabla la escribe su propio servicio, que es
// quien conoce sus reglas: el UNIQUE de los tipos de prueba vive en el servicio de pruebas,
// el upsert 1:1 en el de documento, el recalculo del Vo.Bo. en el recalculador. Lo unico
// que aporta esta clase es QUE se llama, EN QUE orden, y que todo pase o no pase junto.
//
// ⭐ LA TRANSACCION ES LO QUE RESUELVE EL PROBLEMA VIEJO.
//
// Siendo @Stateless, el contenedor abre una transaccion REQUIRED en registrar() y la
// propaga a todas las llamadas de adentro. Si la fila 3 de 5 falla, las dos primeras se van
// con ella: todas las excepciones del proyecto heredan de RuntimeException, asi que el
// rollback es automatico. Antes eran N POST sueltos y un 409 a mitad de camino dejaba media
// verificacion guardada, sin forma de saber cual mitad.
//
// ❗ NO SABE NADA DEL ENTORNO. No pregunta de que ambiente salio la solicitud ni que pasos
//    tenia el wizard. Si el front no mando documentacion, no se escribe documentacion, y
//    punto: por que no la mando (el ambiente no la lleva, el usuario no la completo) es
//    decision del front y el backend no la reconstruye.
@Stateless
public class ImplantacionVerificacionServiceImpl implements ImplantacionVerificacionService {

    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionChecklistService checklistService;
    @Inject
    private ImplantacionPruebaService pruebaService;
    @Inject
    private ImplantacionDocumentoService documentoService;
    @Inject
    private ImplantacionAvisoVersionService avisoVersionService;
    @Inject
    private ImplantacionVoBoService voBoService;

    // ⭐ POST: agrega. Para "crear".
    @Override
    public ImplantacionVerificacionDto registrar(ImplantacionVerificacionRequestDto dto) {
        return guardar(dto, false);
    }

    // ⭐ PUT: sincroniza. Para "actualizar".
    @Override
    public ImplantacionVerificacionDto reemplazar(ImplantacionVerificacionRequestDto dto) {
        return guardar(dto, true);
    }

    // ⭐ GET: el estado completo, sin escribir nada. Es lo que el cliente lee ANTES de
    // editar, para poder devolver el lote entero en el PUT.
    @Override
    public ImplantacionVerificacionDto consultar(Long solicitudId) {
        if (solNImplantacionRepository.findById(solicitudId).isEmpty()) {
            throw new RecursoNoEncontradoException("No existe la solicitud " + solicitudId);
        }
        return new ImplantacionVerificacionDto(
                solicitudId,
                checklistService.listarPorSolicitud(solicitudId),
                pruebaService.listarPorSolicitud(solicitudId),
                documentoService.buscarPorSolicitud(solicitudId),
                avisoVersionService.buscarPorSolicitud(solicitudId),
                voBoService.buscarPorSolicitudONulo(solicitudId));
    }

    // El cuerpo compartido. La UNICA diferencia entre POST y PUT son los paneles 1:N: el
    // primero agrega, el segundo sincroniza. Los 1:1 ya eran upsert en los dos casos, asi
    // que ahi no cambia nada -- IMPL_DOCUMENTO e IMPL_AVISO_VERSIONES tienen UNIQUE en
    // ID_IMPLANTACION y guardar() resuelve solo si inserta o actualiza.
    private ImplantacionVerificacionDto guardar(ImplantacionVerificacionRequestDto dto, boolean sincronizar) {
        Long solicitudId = dto.idImplantacion();

        // El padre, una sola vez. Cada metodo de panel lo vuelve a verificar por su cuenta
        // (tienen que seguir siendo seguros llamados solos), pero esto es lo que hace que un
        // id inexistente conteste 422 antes de tocar nada, y no a mitad del lote.
        if (solNImplantacionRepository.findById(solicitudId).isEmpty()) {
            throw new ReferenciaInvalidaException("No existe la solicitud " + solicitudId);
        }

        // ❗ En POST las listas traen lo CREADO en esta llamada; en PUT, lo que quedo. Si el
        //    paso no vino: en POST no se agrega nada, en PUT se vacia ese panel -- que es
        //    justo lo que "reemplazar con lo recibido" significa.
        List<ImplantacionChecklistDto> checklist = sincronizar
                ? checklistService.reemplazarTodas(solicitudId, dto.checklistOVacio())
                : checklistService.crearTodas(solicitudId, dto.checklistOVacio());

        List<ImplantacionPruebaDto> pruebas = sincronizar
                ? pruebaService.reemplazarTodas(solicitudId, dto.pruebasOVacio())
                : pruebaService.crearTodas(solicitudId, dto.pruebasOVacio());

        // Los dos paneles 1:1: ausente = no se toca, y se devuelve lo que ya hubiera. Esto
        // es "el backend completa lo recibido": el cliente manda lo que diligencio y la
        // respuesta le vuelve con el resto del estado, sin que tenga que pedirlo aparte.
        //
        // Ojo: ausente NO borra, ni siquiera en el PUT. Borrar la unica fila de un panel 1:1
        // no es algo que la pantalla pida nunca, y "no mande documentacion" es muchisimo mas
        // probable que signifique "no la toques" que "borrala".
        ImplantacionDocumentoDto documento = dto.documento() == null
                ? documentoService.buscarPorSolicitud(solicitudId)
                : documentoService.guardar(solicitudId, dto.documento());

        ImplantacionAvisoVersionDto avisoVersiones = dto.avisoVersiones() == null
                ? avisoVersionService.buscarPorSolicitud(solicitudId)
                : avisoVersionService.guardar(solicitudId, dto.avisoVersiones());

        // El Vo.Bo. se lee al final, ya recalculado por quien correspondiera. Si no se mando
        // nada, no hay nada que recalcular y esto devuelve el estado que ya tenia (o null,
        // si la solicitud nunca tuvo fila en IMPL_VOBO).
        return new ImplantacionVerificacionDto(
                solicitudId,
                checklist,
                pruebas,
                documento,
                avisoVersiones,
                voBoService.buscarPorSolicitudONulo(solicitudId));
    }
}
