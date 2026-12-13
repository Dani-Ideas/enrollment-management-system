-- ============================================================================
-- MINIFORMRESP: las dos columnas nuevas y los 20 responsables de prueba.
-- ============================================================================
--
-- Por que existe este archivo: el proyecto NO tiene seeder (ver CLAUDE.md). Los catalogos
-- tienen que estar en la base antes de desplegar, porque CatalogoImplantacionCacheImpl los
-- lee una sola vez en su @PostConstruct. Si la tabla esta vacia, el <select> sale vacio.
--
-- ORDEN: primero desplegar el EAR nuevo (create-or-extend-tables agrega ID_TIPO_ROL y
-- ACTIVO solo), DESPUES correr esto. Los ALTER de abajo estan igual con IF NOT EXISTS para
-- poder correrlo antes del despliegue sin que se rompa nada: los tipos son los mismos que
-- genera EclipseLink (Long -> BIGINT, Boolean -> BOOLEAN), asi que al desplegar los ve
-- puestos y no toca nada.
--
-- Y despues del INSERT hay que REDESPLEGAR (o reiniciar el dominio) para que la cache de
-- catalogos vea las filas nuevas.
--
-- H2 de desarrollo (RunScript, NO Shell: el Shell no acepta -script):
--   java -cp <domain1>/lib/h2-1.4.200.jar org.h2.tools.RunScript \
--     -url "jdbc:h2:<domain1>/databases/sistemamatriculasdb;AUTO_SERVER=TRUE" \
--     -user sa -password sa -script DOCUMENTATION/datos-responsables.sql
--
-- RunScript no imprime los SELECT; para ver el control del final:
--   java -cp <domain1>/lib/h2-1.4.200.jar org.h2.tools.Shell \
--     -url "jdbc:h2:<domain1>/databases/sistemamatriculasdb;AUTO_SERVER=TRUE" \
--     -user sa -password sa -sql "SELECT * FROM MINIFORMRESP ORDER BY ID_TIPO_ROL;"
--
-- Ya corrido en el H2 de este equipo: 20 filas, 5 jefes, 15 empleados, secuencia en 20.

ALTER TABLE MINIFORMRESP ADD COLUMN IF NOT EXISTS ID_TIPO_ROL BIGINT;
ALTER TABLE MINIFORMRESP ADD COLUMN IF NOT EXISTS ACTIVO BOOLEAN;

-- Los 3 que ya existian pasan a jefes: son los que estan referenciados por las solicitudes
-- ya cargadas, incluido su Responsable de Proyecto. Si quedaran como empleados, esas
-- solicitudes abririan con un responsable que el filtro deja afuera (se sigue viendo, ver
-- opcionesDe() en CampoResponsables.tsx, pero no es el caso que se quiere probar).
-- El CORREO no se toca: el de cada ambiente se carga a mano, nunca desde el repo.
UPDATE MINIFORMRESP SET ID_TIPO_ROL = 1, ACTIVO = TRUE WHERE ID_MINIFORMRESP <= 3;

-- 17 filas nuevas -> 20 en total: 5 con rol de jefe (ID_TIPO_ROL = 1) y 15 empleados (2).
-- El id sale de la secuencia y no escrito a mano: con ids fijos, el proximo insert de la
-- aplicacion pediria un numero que ya existe y moriria con violacion de PK.
-- El correo es el placeholder de siempre; cambialo en la base si queres envios reales.
INSERT INTO MINIFORMRESP (ID_MINIFORMRESP, NOMBRE_LARGO, CORREO, ID_TIPO_ROL, ACTIVO) VALUES
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Ana Soler',         'correoEjemplo@correo.com', 1, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Diego Paredes',     'correoEjemplo@correo.com', 1, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Lucia Moreno',      'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Javier Ortega',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Sofia Peralta',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Martin Aguirre',    'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Valeria Cordoba',   'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Nicolas Herrera',   'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Camila Bustos',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Tomas Figueroa',    'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Paula Medina',      'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Ignacio Rojas',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Florencia Vega',    'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Emilio Sandoval',   'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Rocio Alvarez',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Mateo Quiroga',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Julieta Nunez',     'correoEjemplo@correo.com', 2, TRUE);

-- Control: 20 filas, 5 jefes, 15 empleados.
SELECT COUNT(*) AS TOTAL,
       SUM(CASE WHEN ID_TIPO_ROL = 1 THEN 1 ELSE 0 END) AS JEFES,
       SUM(CASE WHEN ID_TIPO_ROL = 2 THEN 1 ELSE 0 END) AS EMPLEADOS
  FROM MINIFORMRESP;
