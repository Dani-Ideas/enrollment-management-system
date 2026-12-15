#!/usr/bin/env bash
# Carga plantillas de checklist de ejemplo en SOL_N_INSCRIPCION_CHECKLIST_TEMPLATE.
#
# La tabla ya existia en la base (viene del DDL del proyecto real) pero nace vacia: no hay
# seeder en este proyecto, igual que con los catalogos. Sin filas, el selector de plantillas
# del ChecklistEditor se ve pero no tiene nada que ofrecer.
#
# Una plantilla se identifica por NOMBRE + TIPO DE ARQUITECTURA (es la PK real de la tabla,
# junto con el orden de cada fila), y CADA FILA dice a que etapa de la cadena aplica. Por eso
# "Completa" trae filas para Primaria, Secundaria y Universidad: al aplicarla, cada nivel se
# queda solo con las suyas.
#
# Uso (con el EAR ya desplegado):
#   bash DOCUMENTATION/plantillas-checklist-ejemplo.sh
#   bash DOCUMENTATION/plantillas-checklist-ejemplo.sh http://otro-host:8080/SistemaMatriculas/api
#
# Se puede correr mas de una vez: la segunda devuelve 409 ("Ya existe una plantilla ...").
# Para reemplazar una:
#   curl -X DELETE "$BASE/plantillas-checklist/1/Basica"      # <arquitectura>/<nombre>

set -u
BASE="${1:-http://localhost:8080/SistemaMatriculas/api}"
RUTA="$BASE/plantillas-checklist"

# Ids de catalogo. NO se inventan: si tu base tiene otros, cambialos aca. El script los
# imprime abajo para que los veas antes de cargar nada.
ARQ_MONO=1
ARQ_MICRO=2
ETAPA_PRIMARIA=1
ETAPA_SECUNDARIA=2
ETAPA_UNIVERSIDAD=3

echo "=== Catalogos que ve el backend ==="
echo "-- tipos de arquitectura:"
curl -s "$BASE/tipos-arquitectura" | head -c 400; echo
echo "-- etapas:"
curl -s "$BASE/etapas-inscripcion" | head -c 400; echo
echo

crear() {
  local nombre="$1"
  local arquitectura="$2"
  local filas="$3"
  echo "--- $nombre (arquitectura $arquitectura)"
  curl -s -o /tmp/plantilla-respuesta.json -w "HTTP %{http_code}\n" \
    -X POST "$RUTA" \
    -H "Content-Type: application/json" \
    -d "{\"nombre\":\"$nombre\",\"tipoArquitectura\":$arquitectura,\"filas\":$filas}"
  head -c 400 /tmp/plantilla-respuesta.json
  echo
  echo
}

crear "Basica" "$ARQ_MONO" "[
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Datos generales\",\"actividad\":\"Verificar datos del proyecto\",\"descripcion\":\"Nombre, version y descripcion cargados\",\"conexion\":\"Formulario de inscripcion\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Datos generales\",\"actividad\":\"Validar responsables\",\"descripcion\":\"Jefe de carrera, maestro y carrera asignados\",\"conexion\":\"Catalogo de responsables\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Fechas\",\"actividad\":\"Confirmar fecha planteada\",\"descripcion\":\"La fecha planteada cae dentro del periodo\",\"conexion\":\"Calendario academico\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Cierre\",\"actividad\":\"Registrar fecha real\",\"descripcion\":\"Se completa cuando la inscripcion se concreta\",\"conexion\":\"Formulario de inscripcion\",\"comentario\":null}
]"

crear "Completa" "$ARQ_MONO" "[
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Datos generales\",\"actividad\":\"Verificar datos del proyecto\",\"descripcion\":\"Nombre, version y descripcion cargados\",\"conexion\":\"Formulario de inscripcion\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Documentacion\",\"actividad\":\"Adjuntar acta de inscripcion\",\"descripcion\":\"Documento firmado por el jefe de carrera\",\"conexion\":\"Panel de documentacion\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Pruebas\",\"actividad\":\"Prueba de alta\",\"descripcion\":\"La solicitud se crea y queda consultable por id\",\"conexion\":\"Endpoint /solicitudes\",\"comentario\":null},
  {\"etapa\":$ETAPA_SECUNDARIA,\"seccion\":\"Encadenado\",\"actividad\":\"Validar solicitud anterior\",\"descripcion\":\"La primaria existe y tiene su VoBo completo\",\"conexion\":\"Panel de la solicitud\",\"comentario\":null},
  {\"etapa\":$ETAPA_SECUNDARIA,\"seccion\":\"Documentacion\",\"actividad\":\"Registrar aviso de version\",\"descripcion\":\"Reporte de que cambio respecto del nivel anterior\",\"conexion\":\"Panel de aviso de versiones\",\"comentario\":null},
  {\"etapa\":$ETAPA_UNIVERSIDAD,\"seccion\":\"Encadenado\",\"actividad\":\"Validar secundaria\",\"descripcion\":\"La secundaria existe y tiene su VoBo completo\",\"conexion\":\"Panel de la solicitud\",\"comentario\":null},
  {\"etapa\":$ETAPA_UNIVERSIDAD,\"seccion\":\"Cierre\",\"actividad\":\"Vo.Bo. del jefe de carrera\",\"descripcion\":\"Checklist, pruebas y documentacion en verde\",\"conexion\":\"Panel de la solicitud\",\"comentario\":null}
]"

crear "Solo pruebas" "$ARQ_MICRO" "[
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Pruebas\",\"actividad\":\"Prueba de alta\",\"descripcion\":\"La solicitud se crea y queda consultable por id\",\"conexion\":\"Endpoint /solicitudes\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Pruebas\",\"actividad\":\"Prueba de actualizacion\",\"descripcion\":\"Un PUT conserva las formaciones complementarias\",\"conexion\":\"Endpoint /solicitudes/{id}\",\"comentario\":null},
  {\"etapa\":$ETAPA_PRIMARIA,\"seccion\":\"Pruebas\",\"actividad\":\"Prueba de encadenado\",\"descripcion\":\"El nivel siguiente toma esta solicitud como anterior\",\"conexion\":\"Endpoint /solicitudes\",\"comentario\":null}
]"

echo "Listo. Para ver lo que quedo cargado:"
echo "  curl -s $RUTA | head -c 1000"
