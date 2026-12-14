-- ============================================================================
-- CAT_ETAPA_IMPLANTACION: las etapas del checklist. Sin estas filas el checklist
-- es IMPOSIBLE de completar.
-- ============================================================================
--
-- Por que existe este archivo: el proyecto NO tiene seeder (ver CLAUDE.md). Los catalogos
-- tienen que estar en la base antes de desplegar, porque CatalogoImplantacionCacheImpl los
-- lee UNA sola vez en su @PostConstruct. Despues del INSERT hay que REDESPLEGAR (o
-- reiniciar el dominio) para que la cache vea las filas nuevas.
--
-- Sintoma que corrige: en el paso "Checklist" el <select> de Etapa aparece con una sola
-- opcion, "Seleccioná…", y no hay nada para elegir. Como checklistItemValido() en
-- Sol-Implantacion-Form/types.ts exige una etapa, ninguna fila llega a ser valida y el
-- checklist no se puede guardar nunca. GET /api/v2/catalogos lo confirma: la lista
-- lstCatEtapaImplantacion viene con 0 elementos.
--
-- Los NOMBRES de abajo son tentativos: cambialos por los del proyecto real. Renombrar es
-- seguro -- CAT_ETAPA_IMPLANTACION es un catalogo de dos columnas, sin orden, y nada en el
-- backend decide por nombre ni por id (la cadena de etapas y "la etapa anterior" se
-- eliminaron a proposito, ver CLAUDE.md). Lo unico que importa es que HAYA filas.
--
-- H2 de desarrollo (RunScript, NO Shell: el Shell no acepta -script):
--   java -cp <domain1>/lib/h2-1.4.200.jar org.h2.tools.RunScript \
--     -url "jdbc:h2:<domain1>/databases/sistemamatriculasdb;AUTO_SERVER=TRUE" \
--     -user sa -password sa -script DOCUMENTATION/datos-etapas-implantacion.sql
--
-- Es idempotente: se puede correr dos veces sin romper nada.


-- ----------------------------------------------------------------------------
-- 1. LA COLUMNA QUE FALTA EN IMPL_CHECKLIST
-- ----------------------------------------------------------------------------
--
-- CONFIRMADO en el server.log de GlassFish, no es una sospecha. En el deploy:
--
--   Internal Exception: org.h2.jdbc.JdbcSQLIntegrityConstraintViolationException:
--   NULL not allowed for column "ID_ETAPA_IMPLANTACION"; SQL statement:
--   ALTER TABLE IMPL_CHECKLIST ADD ID_ETAPA_IMPLANTACION BIGINT NOT NULL  [23502-200]
--
-- Que paso: ID_ETAPA_IMPLANTACION es un FK que se agrego DESPUES, cuando volvio
-- CAT_ETAPA_IMPLANTACION. create-or-extend-tables intento agregarlo NOT NULL, pero la tabla
-- ya tenia filas y H2 no puede darles valor, asi que rechazo el ALTER. EclipseLink lo deja
-- como WARNING y sigue: el deploy "funciona" y LA COLUMNA NO EXISTE.
--
-- Consecuencia en caliente (tambien en el log):
--
--   Internal Exception: org.h2.jdbc.JdbcSQLSyntaxErrorException:
--   Column "ID_ETAPA_IMPLANTACION" not found
--
-- La entidad la pide en cada SELECT, asi que TODA lectura de IMPL_CHECKLIST explota:
--   - GET /api/v2/solicitudesImplChecklist/{id} da 500 con cualquier id, incluso con uno
--     inexistente, donde deberia dar 404;
--   - GET /api/v2/solicitudesImplVerificacion/{id} hereda ese 500 al listar el checklist;
--   - y POST /api/v2/solicitudesImplVerificacion tambien, aunque no mande ni una fila de
--     checklist: guardar PRUEBAS dispara ImplantacionVoBoRecalculador.recalcular(), que
--     lee el checklist para recalcular el Vo.Bo.
--
-- Se agrega ANULABLE a proposito, que es justo lo que EclipseLink no pudo hacer: las filas
-- viejas no tienen etapa y un NOT NULL volveria a fallar igual. El punto 3 les pone valor
-- despues. El NOT NULL real lo sigue exigiendo Bean Validation antes de cualquier insert.
ALTER TABLE IMPL_CHECKLIST ADD COLUMN IF NOT EXISTS ID_ETAPA_IMPLANTACION BIGINT;


-- ----------------------------------------------------------------------------
-- 2. LAS FILAS DEL CATALOGO
-- ----------------------------------------------------------------------------
--
-- Ids explicitos y chicos para que sean faciles de leer en la pantalla y en el JSON.
--
-- MERGE y no DELETE + INSERT, igual que en datos-estados-panel.sql: el script tiene que
-- poder correrse dos veces, y un DELETE fallaria apenas exista una fila de IMPL_CHECKLIST
-- apuntando a la etapa (FK). MERGE ... KEY inserta si no esta y actualiza el nombre si ya
-- estaba, sin tocar las filas que la referencian.
MERGE INTO CAT_ETAPA_IMPLANTACION (ID_ETAPA_IMPLANTACION, NOMBRE) KEY (ID_ETAPA_IMPLANTACION)
  VALUES (1, 'Pre-implantacion');
MERGE INTO CAT_ETAPA_IMPLANTACION (ID_ETAPA_IMPLANTACION, NOMBRE) KEY (ID_ETAPA_IMPLANTACION)
  VALUES (2, 'Implantacion');
MERGE INTO CAT_ETAPA_IMPLANTACION (ID_ETAPA_IMPLANTACION, NOMBRE) KEY (ID_ETAPA_IMPLANTACION)
  VALUES (3, 'Post-implantacion');
MERGE INTO CAT_ETAPA_IMPLANTACION (ID_ETAPA_IMPLANTACION, NOMBRE) KEY (ID_ETAPA_IMPLANTACION)
  VALUES (4, 'Rollback');


-- ----------------------------------------------------------------------------
-- 3. LAS FILAS VIEJAS DE IMPL_CHECKLIST
-- ----------------------------------------------------------------------------
--
-- Las que existian antes de que el FK apareciera quedaron sin etapa. Se les pone la
-- primera para que la tabla quede consistente; si no, en el proximo deploy EclipseLink
-- vuelve a intentar el NOT NULL y el FK, y vuelve a fallar por el mismo motivo.
--
-- Va DESPUES del punto 2 a proposito: la etapa 1 tiene que existir antes de referenciarla.
UPDATE IMPL_CHECKLIST SET ID_ETAPA_IMPLANTACION = 1 WHERE ID_ETAPA_IMPLANTACION IS NULL;


-- ----------------------------------------------------------------------------
-- 4. LA SECUENCIA
-- ----------------------------------------------------------------------------
--
-- Los ids de arriba se escribieron a mano, asi que la secuencia quedo atras y la proxima
-- etapa que se cree desde la aplicacion chocaria contra una fila existente. Se la adelanta.
ALTER SEQUENCE CAT_ETAPA_IMPLANTACION_SEQ RESTART WITH 100;


-- ----------------------------------------------------------------------------
-- 5. APARTE: COMPONENTES HUERFANOS (diagnostico, NO se ejecuta)
-- ----------------------------------------------------------------------------
--
-- Hallado en el mismo server.log. Es un problema distinto y no bloquea nada hoy, pero esta
-- anotado aca para que no se pierda:
--
--   Referential integrity constraint violation: "FK_IMPL_COMPONENTE_ID_IMPLANTACION:
--   PUBLIC.IMPL_COMPONENTE FOREIGN KEY(ID_IMPLANTACION) REFERENCES
--   PUBLIC.SOL_N_IMPLANTACION(ID_IMPLANTACION)"
--   ALTER TABLE IMPL_COMPONENTE ADD CONSTRAINT FK_IMPL_COMPONENTE_ID_IMPLANTACION ... [23506]
--
-- Hay filas de IMPL_COMPONENTE que apuntan a una solicitud que ya no existe, asi que H2
-- rechaza crear el FK y la tabla quedo SIN esa restriccion. Nada valida hoy que un
-- componente tenga padre. No rompe ninguna lectura, por eso no se noto.
--
-- Primero MIRAR que hay (el borrado no va automatico: son datos, y la decision es tuya):
--
--   SELECT c.* FROM IMPL_COMPONENTE c
--    WHERE NOT EXISTS (SELECT 1 FROM SOL_N_IMPLANTACION s
--                       WHERE s.ID_IMPLANTACION = c.ID_IMPLANTACION);
--
-- Si son basura de pruebas viejas, se limpian y en el proximo deploy EclipseLink crea el
-- FK solo:
--
--   DELETE FROM IMPL_COMPONENTE c
--    WHERE NOT EXISTS (SELECT 1 FROM SOL_N_IMPLANTACION s
--                       WHERE s.ID_IMPLANTACION = c.ID_IMPLANTACION);
