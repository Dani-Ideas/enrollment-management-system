# Envío de correo de las solicitudes de implantación

Todo lo que hay que hacer para que el correo salga de verdad, y qué pasa si no se hace nada.

El emisor está copiado de `TransmisionServiceImpl` de **proyectoDebut** (el portal real), así
que los archivos de `comun/correo/` se pueden llevar allá casi tal cual. Lo único propio de
este proyecto es de dónde sale la configuración: acá son recursos de GlassFish, allá son
filas de `CAT_PARAMETRO` leídas con `ParametroService`. Ese mapeo está en
`comun/correo/ConstanteCorreo.java`.

---

## 1. Las piezas

| Archivo | Qué hace |
|---|---|
| `back/.../comun/correo/CorreoDto.java` | El correo: asunto, cuerpo, to/cc/cco, adjuntos, remitente. Misma forma que allá. |
| `back/.../comun/correo/ArchivoAdjuntoDto.java` | Un adjunto (nombre, extensión, bytes). Hoy nadie manda adjuntos. |
| `back/.../comun/correo/ConstanteCorreo.java` | Los **nombres JNDI** de la configuración. Lo único que cambia al copiar a proyectoDebut. |
| `back/.../comun/correo/ParametrosCorreo.java` | Lee esos recursos del servidor. Equivale a `ParametroService`. |
| `back/.../comun/correo/TransmisionService(Impl).java` | **El que habla con el SMTP.** Jakarta Mail: `Session` → `MimeMessage` → `Transport.send`. |
| `back/.../comun/correo/ResultadoCorreo.java` | Cómo salió: `ENVIADO`, `SIMULADO`, `DESHABILITADO`, `SIN_DESTINATARIOS`, `FALLO`. |
| `back/.../dinamicas/correo/TemplateImplantacion.java` | Las **tres plantillas** (aviso / detalle / acción). Espejo de `plantillasCorreo.ts` del front. |
| `back/.../dinamicas/ejb/NotificacionImplantacionServiceImpl.java` | Junta contexto + texto + **destinatarios** y manda. |
| `back/.../dinamicas/rest/CorreosController.java` | `POST /api/v2/correos/implantacion`. |
| `back/.../estaticos/model/MiniFormRespEty.java` | La columna `CORREO` de `MINIFORMRESP`: de ahí salen los destinatarios. |

Tres disparadores:

| Cuándo | Desde dónde | Plantilla |
|---|---|---|
| Se crea una solicitud | `SolNImplantacionServiceImpl.crear()` | `AVISO` |
| El Vo.Bo. queda completo (las tres marcas en true, y antes no lo estaban) | `ImplantacionVoBoRecalculador.recalcular()` | `DETALLE` |
| El usuario lo pide en el wizard | `CampoCorreoAviso` → `POST /v2/correos/implantacion` | la que elija |

Los dos primeros son **efecto secundario de guardar**: se arma el texto en la transacción y
el envío queda en segundo plano (`enviarEnSegundoPlano`), así un SMTP caído no puede dejar
sin crear la solicitud. El tercero es **sincrónico**: la pantalla tiene que decir si salió.

`actualizar()` **no** avisa: corregir datos no es un hecho que haya que anunciarle a nadie.

---

## 2. Sin configurar nada: modo simulado

La aplicación despliega y funciona igual sin ningún recurso de correo. En vez de salir a la
red, el mensaje completo queda en el log del servidor:

```
[CORREO SIMULADO -- no salio a la red]
De:     correoEjemplo@correo.com
Para:   correoEjemplo@correo.com
CC:
Asunto: [Implantación #2] Checklist de actividades · Proyecto pruebas 3.5.9
Buen día:
...
```

El endpoint responde **200 con `simulado: true`**, y el wizard lo dice en pantalla ("quedó
en el log del servidor"). Es a propósito: que el usuario crea que mandó un correo que no se
mandó es peor que no tener la función.

Para verlo:

```bash
tail -f $GLASSFISH_HOME/glassfish/domains/domain1/logs/server.log | grep -A 20 "CORREO SIMULADO"
```

---

## 3. Los correos en la base (esto hay que hacerlo igual)

Los destinatarios salen de `MINIFORMRESP.CORREO`. La columna es nueva y **nullable**:
`create-or-extend-tables` sólo crea y agrega, nunca renombra ni dropea, así que una columna
nueva `NOT NULL` sobre una tabla con filas rompería todos los inserts siguientes.

Sin este `UPDATE` el correo **igual sale**: cuando no hay ningún destinatario, el emisor se
lo manda al **propio remitente** (`correo/remitente`, o el placeholder). Así el aviso llega a
una bandeja de verdad, con su plantilla y sus datos, en vez de quedarse sólo en el log.
`SIN_DESTINATARIOS` ya sólo ocurre si tampoco hay remitente configurado. Aun así conviene
cargar los correos, porque el autoenvío es un piso, no el destino que se quiere:

```sql
-- Placeholder: es el único correo que aparece en git. Cambialo por direcciones reales
-- en la base, no en el código.
UPDATE MINIFORMRESP SET CORREO = 'correoEjemplo@correo.com';

-- O uno por responsable:
UPDATE MINIFORMRESP SET CORREO = 'ana@ejemplo.com'   WHERE ID_MINIFORMRESP = 1;
UPDATE MINIFORMRESP SET CORREO = 'bruno@ejemplo.com' WHERE ID_MINIFORMRESP = 2;
```

Si la columna no existe (base vieja), EclipseLink la agrega al desplegar. Si el despliegue
no la crea, a mano:

```sql
ALTER TABLE MINIFORMRESP ADD COLUMN CORREO VARCHAR(255);
```

---

## 4. Que GlassFish mande correo de verdad

Con el dominio **arriba** (`asadmin start-domain`). Todo esto vive en `domain.xml`, fuera
del repositorio: en git no queda ni un host ni una contraseña.

### 4.1 El recurso JavaMail — lo único obligatorio

```bash
asadmin create-javamail-resource \
  --mailhost smtp.midominio.com \
  --mailuser usuario \
  --fromaddress correoEjemplo@correo.com \
  --storeprotocol imap \
  --transprotocol smtp \
  --property mail.smtp.port=587:mail.smtp.auth=true:mail.smtp.starttls.enable=true \
  mail/proyectoDebut
```

El nombre `mail/proyectoDebut` es el de `ConstanteCorreo.SESION_MAIL`: si se cambia uno, se
cambia el otro.

La contraseña **no** va en ese comando (se vería en el historial del shell). Se agrega como
propiedad aparte:

```bash
asadmin set resources.mail-resource.mail/proyectoDebut.property.mail-smtp-password=LA_CONTRASENA
```

Y si el SMTP es de Gmail/Office365, el puerto y el TLS cambian:

```bash
# Gmail (requiere contraseña de aplicación, no la del usuario)
asadmin set resources.mail-resource.mail/proyectoDebut.host=smtp.gmail.com
asadmin set resources.mail-resource.mail/proyectoDebut.property.mail-smtp-port=587
asadmin set resources.mail-resource.mail/proyectoDebut.property.mail-smtp-starttls-enable=true
```

Comprobar que quedó:

```bash
asadmin list-javamail-resources
asadmin get resources.mail-resource.mail/proyectoDebut.*
```

> ⚠️ `asadmin ping-connection-pool` **no** sirve para esto: es para datasources. El recurso
> de correo se prueba mandando un correo (sección 6).

### 4.2 Los tres opcionales — el equivalente de los parámetros de proyectoDebut

Son recursos *custom* de texto o booleano. Los tres usan la misma factory de GlassFish:

```bash
FACTORY=org.glassfish.resources.custom.factory.PrimitivesAndStringFactory

# Lista autorizada: las únicas direcciones a las que el endpoint acepta mandar, además de
# los responsables de la propia solicitud. Separadas por ";".
asadmin create-custom-resource \
  --restype java.lang.String --factoryclass $FACTORY \
  --property value='coordinacion@ejemplo.com;mesa.ayuda@ejemplo.com' \
  correo/implantacionDestinatarios

# Copia fija de todos los avisos.
asadmin create-custom-resource \
  --restype java.lang.String --factoryclass $FACTORY \
  --property value='supervision@ejemplo.com' \
  correo/implantacionCc

# Interruptor de apagado. Si NO existe, se envía: es para apagar, no para habilitar.
asadmin create-custom-resource \
  --restype java.lang.Boolean --factoryclass $FACTORY \
  --property value=true \
  correo/implantacionHabilitado

# Remitente, si se quiere distinto del --fromaddress del recurso JavaMail.
asadmin create-custom-resource \
  --restype java.lang.String --factoryclass $FACTORY \
  --property value='correoEjemplo@correo.com' correo/remitente
asadmin create-custom-resource \
  --restype java.lang.String --factoryclass $FACTORY \
  --property value='Proyecto Debut · Implantaciones' correo/remitenteNombre
```

Apagar el envío sin redesplegar (nada se cachea, toma efecto al instante):

```bash
asadmin set resources.custom-resource.correo/implantacionHabilitado.property.value=false
```

Ver y borrar:

```bash
asadmin list-custom-resources
asadmin delete-custom-resource correo/implantacionCc
```

### 4.3 Si no hay SMTP a mano

Un servidor de prueba local que no manda nada y muestra lo que recibe:

```bash
python3 -m smtpd -n -c DebuggingServer localhost:2525   # (Python < 3.12)
# o: pipx install aiosmtpd && python3 -m aiosmtpd -n -l localhost:2525

asadmin create-javamail-resource \
  --mailhost localhost --mailuser nadie \
  --fromaddress correoEjemplo@correo.com \
  --property mail.smtp.port=2525:mail.smtp.auth=false \
  mail/proyectoDebut
```

---

## 5. El endpoint

`POST /proyecto-debut-des/api/v2/correos/implantacion`

```jsonc
{
  "solicitudId": 2,
  "proyecto": "Proyecto pruebas", "version": "3.5.9",
  "sistema": "SAV", "ambiente": "Pruebas", "estado": "Registrada",
  "descripcion": "",
  "fechaPlanteada": "28/08/2026 19:05:00", "fechaReal": "",
  "responsableProyecto": "Ana", "responsableDesarrollo": "Bruno", "responsableImplantacion": "Carla",

  "paso": "checklist",                       // obligatorio
  "tituloPaso": "Checklist de actividades",
  "resumenPaso": "Se registraron 3 actividades en el checklist.",
  "detalles": [], "pendientes": [],

  "plantilla": "aviso",                      // aviso | detalle | accion
  "asunto": "", "cuerpo": "",                // vacíos -> los arma el servidor
  "para": ""                                 // vacío -> a los responsables de la solicitud
}
```

Respuesta:

```json
{
  "enviado": true, "simulado": true, "fallo": false,
  "mensaje": "No hay recurso de correo (mail/proyectoDebut): el mensaje quedo en el log.",
  "solicitudId": 2,
  "asunto": "[Implantación #2] Checklist de actividades · Proyecto pruebas 3.5.9",
  "destinatarios": ["correoEjemplo@correo.com"]
}
```

| Código | Cuándo |
|---|---|
| 200 | Salió, o quedó simulado, o está apagado, o no había destinatarios. El cuerpo lo distingue. |
| 400 | Falta `paso` (Bean Validation → `ProblemDetails` con el campo). |
| 502 | El servidor de correo lo rechazó. |

### A quién le llega — la regla que no se negocia

El front **no** elige los destinatarios:

```
autorizadas = MINIFORMRESP.CORREO de los tres responsables de la solicitud
            + correo/implantacionDestinatarios

"para" vacío  -> se manda a todas las autorizadas
"para" con algo -> sólo a las que están en autorizadas; el resto se descarta y se avisa
nada de nada  -> se manda al propio remitente (autoenvío)
```

El **autoenvío** es el último escalón, en `TransmisionServiceImpl.enviarEmail`: con la lista
vacía el mensaje se dirige al remitente en vez de descartarse. Es lo que hace que el aviso
automático funcione sin ninguna configuración previa.

### Envío automático

Tres disparadores, ninguno necesita que alguien abra el panel de correo:

| Cuándo | Dónde |
|---|---|
| Al dar de alta la solicitud | `SolNImplantacionServiceImpl.crear()` → `avisarAlta()` |
| Cuando el Vo.Bo. pasa a completo | `ImplantacionVoBoRecalculador` → `avisarVoBoCompleto()` |
| Al guardar la verificación desde la pantalla | `FormularioImplantaciones`, en el éxito de `cadenaMutation`: un `POST /v2/correos/implantacion` por cada paso de `PASOS_CON_CORREO`, con la plantilla por defecto y `para` vacío |

Los dos primeros los arma el backend solo; el tercero manda los datos del paso (que sólo
tiene la pantalla) y el backend arma el texto con la misma plantilla. El panel manual sigue
existiendo para reenviar o para editar el texto antes de mandarlo.

Sin esto, cualquiera que llegue al endpoint puede mandarse el detalle de una implantación a
una dirección de afuera. Es la misma recomendación de proyectoDebut, donde los destinatarios
salen siempre de los parámetros `MENSAJERIA_*`.

---

## 6. Probarlo

```bash
# Simulado o real, según lo que esté configurado
curl -i -X POST http://localhost:8080/proyecto-debut-des/api/v2/correos/implantacion \
  -H 'Content-Type: application/json' \
  -d '{"solicitudId":2,"paso":"checklist","tituloPaso":"Checklist de actividades",
       "resumenPaso":"Prueba de envío.","plantilla":"aviso",
       "proyecto":"","version":"","sistema":"","ambiente":"","estado":"","descripcion":"",
       "fechaPlanteada":"","fechaReal":"",
       "responsableProyecto":"","responsableDesarrollo":"","responsableImplantacion":"",
       "detalles":[],"pendientes":[],"asunto":"","cuerpo":"","para":""}'

# El aviso del alta sale solo al crear una solicitud, y el del Vo.Bo. al completarlo
tail -f $GLASSFISH_HOME/glassfish/domains/domain1/logs/server.log | grep -i correo
```

---

## 7. Lo que falta

- **No hay historial.** El backend manda los correos y no los guarda: ninguna de las 15
  tablas los registra. `historialCorreos()` en el front muestra lo de la pestaña actual y
  los de ejemplo de `datosFicticios.ts`.
- **Sin reintentos.** Si el SMTP rechaza, queda en el log y nada más.
- **Sin adjuntos.** El emisor los soporta (`ArchivoAdjuntoDto`, 7 formatos); ninguna
  plantilla los usa.
- **Las plantillas están dos veces**, en el front (`plantillasCorreo.ts`) y en el back
  (`TemplateImplantacion`), con el mismo texto a propósito: el wizard muestra lo que va a
  salir. Si el borrador editable se saca de la pantalla, la del front se borra y el back
  sigue funcionando solo.
