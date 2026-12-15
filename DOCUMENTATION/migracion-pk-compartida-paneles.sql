-- =============================================================================
-- MIGRACION: clave primaria compartida en los tres paneles 1:1, y baja del
--            estado del Vo.Bo.
-- =============================================================================
--
-- ⚠️ ESTE SCRIPT SE CORRE UNA SOLA VEZ, no es un seed idempotente como
--    datos-responsables.sql. Los DROP van con IF EXISTS, pero los UPDATE de la
--    seccion 2 fallan en una segunda corrida con "Column ID_IMPLANTACION not
--    found": eso significa que la migracion YA se aplico y no hay nada roto.
--
-- POR QUE
-- -------
-- En las tablas reales de proyectoDebut, el id de IMPL_VOBO, IMPL_DOCUMENTO e
-- IMPL_AVISO_VERSIONES es PK **y** FK a la implantacion al mismo tiempo: UNA
-- SOLA COLUMNA. No existe un id propio del panel aparte del de la solicitud.
-- La imitacion tenia una PK sustituta de secuencia MAS una columna
-- ID_IMPLANTACION aparte con UNIQUE, y los dos numeros ya habian divergido
-- (IMPL_VOBO con PK 2 apuntando a la solicitud 5, PK 3 a la 8, PK 4 a la 9).
--
-- Ademas IMPL_VOBO tenia una columna ID_ESTADO -> MINIFORMEST para una
-- "revision humana" (ids >= 400: sin revisar / en revision / aprobado /
-- desaprobado). Eso tambien era invencion: la tabla real es el id y los tres
-- booleanos, nada mas. Las filas de catalogo >= 400 nunca existieron, por eso
-- el <select> de la pantalla estaba siempre deshabilitado.
--
-- ⚠️ create-or-extend-tables SOLO agrega: nunca borra ni renombra. Sin este
--    script la columna vieja ID_IMPLANTACION queda con su NOT NULL y rechaza
--    todo insert nuevo, porque la entidad ya no la mapea y nadie la completa.
--    Redesplegar NO alcanza.
--
-- COMO CORRERLO (con el dominio levantado, AUTO_SERVER=TRUE):
--
--   java -cp <glassfish>/glassfish/domains/domain1/lib/h2-1.4.200.jar \
--     org.h2.tools.RunScript \
--     -url "jdbc:h2:<glassfish>/glassfish/domains/domain1/databases/sistemamatriculasdb;AUTO_SERVER=TRUE" \
--     -user sa -password sa \
--     -script DOCUMENTATION/migracion-pk-compartida-paneles.sql -showResults
--
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Fuera las FK viejas (los nombres FK_<tabla>_<columna> los pone EclipseLink
--    y son deterministas; los de PRIMARY KEY y UNIQUE son autogenerados
--    -- CONSTRAINT_95, CONSTRAINT_46 -- y cambian de base en base, asi que NO se
--    nombran aca: el DROP COLUMN de la seccion 3 se lleva puesto el UNIQUE solo).
-- -----------------------------------------------------------------------------
ALTER TABLE IMPL_VOBO            DROP CONSTRAINT IF EXISTS FK_IMPL_VOBO_ID_IMPLANTACION;
ALTER TABLE IMPL_VOBO            DROP CONSTRAINT IF EXISTS FK_IMPL_VOBO_ID_ESTADO;
ALTER TABLE IMPL_DOCUMENTO       DROP CONSTRAINT IF EXISTS FK_IMPL_DOCUMENTO_ID_IMPLANTACION;
ALTER TABLE IMPL_AVISO_VERSIONES DROP CONSTRAINT IF EXISTS FK_IMPL_AVISO_VERSIONES_ID_IMPLANTACION;


-- -----------------------------------------------------------------------------
-- 2. El id pasa a ser el de la solicitud.
--
--    Sin riesgo de choque de PK: los valores destino (los de ID_IMPLANTACION)
--    nunca pisan a otra fila de la misma tabla, porque ID_IMPLANTACION ya tenia
--    UNIQUE -- dos paneles no pueden apuntar a la misma solicitud.
-- -----------------------------------------------------------------------------
UPDATE IMPL_VOBO            SET ID_IMPLANTACION_VOBO            = ID_IMPLANTACION;
UPDATE IMPL_DOCUMENTO       SET ID_IMPLANTACION_DOCUMENTO       = ID_IMPLANTACION;
UPDATE IMPL_AVISO_VERSIONES SET ID_IMPLANTACION_AVISO_VERSIONES = ID_IMPLANTACION;


-- -----------------------------------------------------------------------------
-- 3. Fuera las columnas que no existen en las tablas reales.
-- -----------------------------------------------------------------------------
ALTER TABLE IMPL_VOBO            DROP COLUMN IF EXISTS ID_IMPLANTACION;
ALTER TABLE IMPL_VOBO            DROP COLUMN IF EXISTS ID_ESTADO;
ALTER TABLE IMPL_DOCUMENTO       DROP COLUMN IF EXISTS ID_IMPLANTACION;
ALTER TABLE IMPL_AVISO_VERSIONES DROP COLUMN IF EXISTS ID_IMPLANTACION;


-- -----------------------------------------------------------------------------
-- 4. La FK nueva, ahora sobre la misma columna que es PK.
-- -----------------------------------------------------------------------------
ALTER TABLE IMPL_VOBO
  ADD CONSTRAINT IF NOT EXISTS FK_IMPL_VOBO_SOLICITUD
  FOREIGN KEY (ID_IMPLANTACION_VOBO) REFERENCES SOL_N_IMPLANTACION (ID_IMPLANTACION);

ALTER TABLE IMPL_DOCUMENTO
  ADD CONSTRAINT IF NOT EXISTS FK_IMPL_DOCUMENTO_SOLICITUD
  FOREIGN KEY (ID_IMPLANTACION_DOCUMENTO) REFERENCES SOL_N_IMPLANTACION (ID_IMPLANTACION);

ALTER TABLE IMPL_AVISO_VERSIONES
  ADD CONSTRAINT IF NOT EXISTS FK_IMPL_AVISO_VERSIONES_SOLICITUD
  FOREIGN KEY (ID_IMPLANTACION_AVISO_VERSIONES) REFERENCES SOL_N_IMPLANTACION (ID_IMPLANTACION);


-- -----------------------------------------------------------------------------
-- 5. Las secuencias ya no se usan: con la PK compartida el id lo copia @MapsId
--    desde la relacion, no lo genera nadie.
-- -----------------------------------------------------------------------------
DROP SEQUENCE IF EXISTS IMPL_VOBO_SEQ;
DROP SEQUENCE IF EXISTS IMPL_DOCUMENTO_SEQ;
DROP SEQUENCE IF EXISTS IMPL_AVISO_VERSIONES_SEQ;


-- -----------------------------------------------------------------------------
-- 6. Comprobacion. Las tres tablas tienen que quedar con el id = id de la
--    solicitud, sin ID_IMPLANTACION y sin ID_ESTADO.
-- -----------------------------------------------------------------------------
SELECT 'VOBO'  AS TABLA, ID_IMPLANTACION_VOBO            AS ID FROM IMPL_VOBO
UNION ALL
SELECT 'DOC',           ID_IMPLANTACION_DOCUMENTO              FROM IMPL_DOCUMENTO
UNION ALL
SELECT 'AVISO',         ID_IMPLANTACION_AVISO_VERSIONES        FROM IMPL_AVISO_VERSIONES
ORDER BY TABLA, ID;

SELECT TABLE_NAME, COLUMN_NAME
  FROM INFORMATION_SCHEMA.COLUMNS
 WHERE TABLE_NAME IN ('IMPL_VOBO', 'IMPL_DOCUMENTO', 'IMPL_AVISO_VERSIONES')
 ORDER BY TABLE_NAME, ORDINAL_POSITION;
