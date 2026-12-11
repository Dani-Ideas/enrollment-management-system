package org.example.comun.correo;

// El envio de correo, visto desde quien lo usa: se le pasa un CorreoDto armado y una
// bandera, y devuelve como salio.
//
// Mismo nombre y misma idea que TransmisionService de proyectoDebut (de ahi el nombre
// "transmision", que alla cubre cualquier salida hacia afuera). Dos diferencias, las dos
// explicadas en su archivo:
//
//   - devuelve ResultadoCorreo en vez de void + CustomException;
//   - no tiene los generarCorreoX() de alla (generarCorreoGOF, generarCorreoCOI,
//     generarCorreoTimerInicioDia...), porque son metodos de ESE dominio: uno por lista de
//     destinatarios del portal real. El equivalente de aca esta en
//     dinamicas/service/NotificacionImplantacionService, que es quien conoce las
//     implantaciones.
public interface TransmisionService {

    // parametroHabilitado: el nombre del recurso booleano que prende o apaga ESTE tipo de
    // correo (ver ConstanteCorreo). Si el recurso no existe, se envia: la bandera es un
    // interruptor para apagar, no un permiso que haya que dar.
    ResultadoCorreo enviarEmail(CorreoDto msj, String parametroHabilitado);

    // Lo mismo, pero sin esperar al SMTP y sin devolver nada.
    //
    // Es para los avisos que el backend dispara SOLO, como efecto secundario de guardar
    // (el alta y el Vo.Bo. completo): ahi quien llama no tiene a quien contarle el
    // resultado y no puede quedarse colgado esperando a un servidor de correo lento.
    //
    // ⚠️ El CorreoDto se arma ANTES de llamar a este metodo, dentro de la transaccion de
    // quien llama. El cuerpo del correo se lee de la entidad (proyecto, ambiente,
    // responsables), y esas relaciones son LAZY: armarlo del otro lado, ya en el hilo
    // asincrono y fuera de la transaccion, fallaria al tocarlas.
    void enviarEnSegundoPlano(CorreoDto msj, String parametroHabilitado);
}
