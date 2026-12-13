-- ============================================================================
-- MINIFORMEST: los estados EXCLUSIVOS del checklist (100+) y del Vo.Bo. (400+).
-- ============================================================================
--
-- No se agrega ninguna tabla: son filas de MINIFORMEST, la misma de siempre
-- (Pendiente / En progreso / Completada / Cancelada, ids 1 a 4). Lo unico que las separa
-- es el ID, en tres tramos:
--
--     < 100    la solicitud y las pruebas   (los de siempre)
--     100-399  el checklist                 ("---CHKL")
--     >= 400   el Vo.Bo.                    (la revision humana)
--
-- El front corta por esos numeros (ID_ESTADO_CHECKLIST_DESDE e ID_ESTADO_VOBO_DESDE en
-- Sol-Implantacion-Form/types.ts), nunca por el nombre.
--
-- El sufijo "---CHKL" es para el ojo: en el <select> del checklist se ve de que catalogo
-- viene la fila. El backend NO lo mira: el Vo.Bo. decide por ID (ID_COMPLETADA = 3 y
-- ID_COMPLETADA_CHECKLIST = 102 en ImplantacionVoBoRecalculador), asi que renombrar
-- cualquiera de estas filas no rompe nada. Lo que NO se puede es cambiarles el id.
--
-- Por que existe este archivo: el proyecto NO tiene seeder (ver CLAUDE.md). Los catalogos
-- tienen que estar en la base antes de desplegar, porque CatalogoImplantacionCacheImpl los
-- lee una sola vez en su @PostConstruct. Despues del INSERT hay que REDESPLEGAR (o
-- reiniciar el dominio) para que la cache vea las filas nuevas.
--
-- La secuencia MINIFORMEST_SEQ NO se toca a proposito: sigue entregando ids chicos, que es
-- lo correcto -- un estado nuevo de la solicitud tiene que nacer abajo de 100, no arriba.
--
-- H2 de desarrollo (RunScript, NO Shell: el Shell no acepta -script):
--   java -cp <domain1>/lib/h2-1.4.200.jar org.h2.tools.RunScript \
--     -url "jdbc:h2:<domain1>/databases/sistemamatriculasdb;AUTO_SERVER=TRUE" \
--     -user sa -password sa -script DOCUMENTATION/datos-estados-panel.sql
--
-- Para verificar:
--   SELECT ID_MINIFORMEST, ESTADO FROM MINIFORMEST ORDER BY ID_MINIFORMEST;
-- ============================================================================

-- Ids fijos a proposito: el 100 es el corte y tiene que ser exacto.
--
-- MERGE y no DELETE + INSERT: el script tiene que poder correrse dos veces, y un DELETE
-- revienta contra la FK en cuanto IMPL_CHECKLIST tenga una sola fila apuntando a estos
-- estados. MERGE ... KEY inserta si no esta y actualiza el nombre si ya estaba, sin tocar
-- las filas que lo referencian. (Es sintaxis de H2, igual que el resto de este archivo.)
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (100, 'pendiente---CHKL');
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (101, 'en progreso---CHKL');
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (102, 'completada---CHKL');
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (103, 'cancelada---CHKL');

-- ----------------------------------------------------------------------------
-- Los del Vo.Bo. (400+). La fila 400 es la que la pantalla muestra cuando el Vo.Bo.
-- todavia no tiene estado: IMPL_VOBO.ID_ESTADO es nullable y el recalculador crea la fila
-- al guardar un panel, sin que nadie haya revisado nada.
-- ----------------------------------------------------------------------------
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (400, 'sin revisar');
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (401, 'en revision');
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (402, 'aprobado');
MERGE INTO MINIFORMEST (ID_MINIFORMEST, ESTADO) KEY (ID_MINIFORMEST)
    VALUES (403, 'desaprobado');
