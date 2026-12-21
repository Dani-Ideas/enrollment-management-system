package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.ReglaDeNegocioException;
import org.example.comun.docx.LectorTablaDocx;
import org.example.dinamicas.dto.ConfirmarImportacionRequestDto;
import org.example.dinamicas.dto.SolRImplantacionDocumentoDto;
import org.example.dinamicas.dto.SolRImplantacionDocumentoRequestDto;
import org.example.dinamicas.dto.ImportarDocumentosWordRequestDto;
import org.example.dinamicas.dto.PrevisualizacionImportacionDto;
import org.example.dinamicas.mapper.SolRImplantacionDocumentoMapper;
import org.example.dinamicas.model.SolRImplantacionDocumentoEty;
import org.example.dinamicas.model.SolRImplantacionDocumentoIdEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.SolRImplantacionDocumentoRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.SolRImplantacionDocumentoService;
import org.example.estaticos.mapper.CatDocumentoMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.example.estaticos.model.CatDocumentoEty;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.repository.CatDocumentoRepository;
import org.example.estaticos.repository.MiniFormEstRepository;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
@Stateless
public class SolRImplantacionDocumentoServiceImpl implements SolRImplantacionDocumentoService {

    // Encabezados que se buscan en la primera fila de la tabla del Word, ya normalizados.
    private static final String COL_ID_DOCUMENTO = "ID DOCUMENTO";
    private static final String COL_DOCUMENTO = "DOCUMENTO";
    private static final String COL_SOLUCION_TI = "SOLUCION TI";
    private static final String COL_COMPLETO = "COMPLETO";
    private static final String COL_ESTADO = "ESTADO";
    private static final String COL_ETAPA = "ETAPA";

    private static final Set<String> AFIRMATIVOS = Set.of("SI", "S", "X", "TRUE", "1", "VERDADERO");
    private static final Set<String> NEGATIVOS = Set.of("NO", "N", "FALSE", "0", "FALSO");

    @Inject
    private SolRImplantacionDocumentoRepository solRImplantacionDocumentoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private CatDocumentoRepository catDocumentoRepository;
    @Inject
    private SolRImplantacionDocumentoMapper solRImplantacionDocumentoMapper;
    @Inject
    private CatDocumentoMapper catDocumentoMapper;

    @Inject
    private MiniFormEstRepository miniFormEstRepository;

    @Inject
    private MiniFormEstMapper miniFormEstMapper;

    @Override
    public List<SolRImplantacionDocumentoDto> listarPorSolicitud(Long solicitudId) {
        return solRImplantacionDocumentoMapper.toDtoList(solRImplantacionDocumentoRepository.findBySolicitudId(solicitudId));
    }

    // =========================================================================
    // PASO 1: leer el Word. Ni un insert, ni un update.
    // =========================================================================

    /**
     * Lee la tabla del .docx, resuelve cada celda contra los catalogos y devuelve lo que
     * salio, para que el usuario lo verifique.
     *
     * Este metodo NO ESCRIBE. Si alguna vez hay que tocarlo, esa sigue siendo la regla: lo
     * que vuelve de aca es una propuesta, y quien decide es el usuario en el paso siguiente.
     *
     * Del .docx solo salen los datos; el archivo no se guarda en ningun lado.
     */
    @Override
    public PrevisualizacionImportacionDto previsualizar(ImportarDocumentosWordRequestDto dto) {
        // Se valida que la solicitud exista igual, aunque no se escriba: es mejor fallar acá
        // que dejar al usuario verificar 40 filas y recién entonces decirle que no hay dónde
        // colgarlas.
        exigirSolicitud(dto.idImplantacion());

        List<List<String>> filas = LectorTablaDocx.leerPrimeraTabla(decodificar(dto.archivoBase64()));
        if (filas.size() < 2) {
            throw new ReglaDeNegocioException(
                    "El documento no tiene una tabla con datos: se esperaba una fila de "
                            + "encabezados y al menos una fila más. Usá la plantilla.");
        }

        Map<String, Integer> columnas = ubicarColumnas(filas.get(0));
        List<PrevisualizacionImportacionDto.FilaRechazada> rechazadas = new ArrayList<>();
        List<PrevisualizacionImportacionDto.FilaLeida> candidatas = new ArrayList<>();
        int filasConDatos = 0;

        for (int i = 1; i < filas.size(); i++) {
            List<String> fila = filas.get(i);
            // Word deja filas vacías al final de una tabla: no son un error.
            if (filaVacia(fila)) {
                continue;
            }
            filasConDatos++;
            // +1 porque el usuario cuenta el encabezado como la fila 1 del Word.
            int numeroFila = i + 1;
            String textoDocumento = celda(fila, columnas.get(COL_DOCUMENTO));
            try {
                candidatas.add(resolverFila(fila, columnas, textoDocumento));
            } catch (ReglaDeNegocioException | ReferenciaInvalidaException e) {
                rechazadas.add(new PrevisualizacionImportacionDto.FilaRechazada(
                        numeroFila, textoDocumento, e.getMessage()));
            }
        }

        return new PrevisualizacionImportacionDto(
                filasConDatos, candidatas.size(), List.copyOf(rechazadas), List.copyOf(candidatas));
    }

    /**
     * Una fila del Word -> una FilaLeida, SIN persistir y SIN tocar la base mas que para
     * resolver el documento.
     *
     * ❗ EL ESTADO YA SE RESUELVE contra MINIFORMEST, porque ahora tiene columna y se guarda.
     *    Una fila cuyo estado no exista en el catalogo se RECHAZA con su motivo, igual que una
     *    cuyo documento no exista: guardar una FK que no resuelve no es una opcion.
     *
     *    ETAPA y SOLUCION TI siguen leyendose como texto crudo y siguen sin resolverse: no
     *    tienen columna, asi que validarlos seria hacer fallar filas por datos que se tiran.
     */
    private PrevisualizacionImportacionDto.FilaLeida resolverFila(
            List<String> fila, Map<String, Integer> columnas, String textoDocumento) {

        String textoId = celda(fila, columnas.get(COL_ID_DOCUMENTO));
        if (textoDocumento.isBlank() && textoId.isBlank()) {
            throw new ReglaDeNegocioException(
                    "La fila no identifica ningún documento: ni Id documento ni Documento");
        }

        CatDocumentoEty documento = textoId.isBlank()
                ? porNombre(textoDocumento)
                : porId(textoId, textoDocumento);

        MiniFormEstEty estado = estadoDesdeTexto(celda(fila, columnas.get(COL_ESTADO)));

        return new PrevisualizacionImportacionDto.FilaLeida(
                catDocumentoMapper.toDto(documento),
                leerCompleto(celda(fila, columnas.get(COL_COMPLETO))),
                estado == null ? null : miniFormEstMapper.toDto(estado),
                celda(fila, columnas.get(COL_ETAPA)),
                celda(fila, columnas.get(COL_SOLUCION_TI)));
    }

    // =========================================================================
    // PASO 2: guardar lo que el usuario verifico.
    // =========================================================================

    @Override
    public List<SolRImplantacionDocumentoDto> confirmar(ConfirmarImportacionRequestDto dto) {
        SolNImplantacionEty solicitud = exigirSolicitud(dto.idImplantacion());
        List<SolRImplantacionDocumentoDto> guardadas = new ArrayList<>();

        for (SolRImplantacionDocumentoRequestDto fila : dto.filas()) {
            // La fila trae su propio idImplantacion; que no contradiga al del sobre.
            if (!dto.idImplantacion().equals(fila.idImplantacion())) {
                throw new ReglaDeNegocioException(
                        "Una de las filas apunta a la solicitud " + fila.idImplantacion()
                                + " y la importación es de la " + dto.idImplantacion());
            }
            guardadas.add(solRImplantacionDocumentoMapper.toDto(upsertDesde(solicitud, fila)));
        }
        return List.copyOf(guardadas);
    }

    @Override
    public SolRImplantacionDocumentoDto guardar(SolRImplantacionDocumentoRequestDto dto) {
        SolNImplantacionEty solicitud = exigirSolicitud(dto.idImplantacion());
        return solRImplantacionDocumentoMapper.toDto(upsertDesde(solicitud, dto));
    }

    /**
     * Upsert por (idImplantacion, idDocumento). Reimportar el mismo Word actualiza las filas
     * en vez de duplicarlas, que es lo unico razonable cuando no hay DELETE.
     */
    private SolRImplantacionDocumentoEty upsertDesde(
            SolNImplantacionEty solicitud, SolRImplantacionDocumentoRequestDto dto) {

        CatDocumentoEty documento = catDocumentoRepository.findById(dto.idDocumento())
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe el documento de catálogo " + dto.idDocumento()));

        SolRImplantacionDocumentoIdEty clave =
                new SolRImplantacionDocumentoIdEty(solicitud.getId(), documento.getId());
        Optional<SolRImplantacionDocumentoEty> existente = solRImplantacionDocumentoRepository.findById(clave);

        // ❗ `completo` NO SE ESCRIBE, ni al insertar ni al actualizar. Sigue llegando en el
        //    request y sigue viajando en la respuesta porque el front lo muestra, pero no se
        //    persiste: queda con el default de la fila. Lo que esta fila guarda es el estado.
        MiniFormEstEty estado = estadoDesdeId(dto.idEstado());

        if (existente.isPresent()) {
            SolRImplantacionDocumentoEty fila = existente.get();
            fila.setEstado(estado);
            return solRImplantacionDocumentoRepository.update(fila);
        }

        SolRImplantacionDocumentoEty nueva = new SolRImplantacionDocumentoEty();
        nueva.setId(clave);
        nueva.setSolicitud(solicitud);
        nueva.setDocumento(documento);
        nueva.setEstado(estado);
        return solRImplantacionDocumentoRepository.insert(nueva);
    }

    // =========================================================================
    // Lectura de la tabla
    // =========================================================================

    /**
     * Ubica las columnas por el texto del encabezado, no por posicion: asi el usuario puede
     * reordenarlas o agregar columnas propias sin romper la importacion.
     *
     * Hace falta al menos UNA de las dos que identifican al documento: "Id documento" o
     * "Documento". Sin ninguna no hay con que resolver las filas.
     */
    private Map<String, Integer> ubicarColumnas(List<String> encabezados) {
        Map<String, Integer> ubicadas = new HashMap<>();
        for (int i = 0; i < encabezados.size(); i++) {
            switch (normalizar(encabezados.get(i))) {
                // Ojo con el orden: "ID DOCUMENTO" tiene que mirarse antes que "DOCUMENTO",
                // y por eso son dos case distintos y no un contains().
                case COL_ID_DOCUMENTO, "ID", "ID_DOCUMENTO" ->
                        ubicadas.putIfAbsent(COL_ID_DOCUMENTO, i);
                case COL_DOCUMENTO -> ubicadas.putIfAbsent(COL_DOCUMENTO, i);
                case COL_COMPLETO -> ubicadas.putIfAbsent(COL_COMPLETO, i);
                case COL_ESTADO -> ubicadas.putIfAbsent(COL_ESTADO, i);
                case COL_ETAPA -> ubicadas.putIfAbsent(COL_ETAPA, i);
                case COL_SOLUCION_TI, "PROYECTO TI", "SOLUCION DE TI" ->
                        ubicadas.putIfAbsent(COL_SOLUCION_TI, i);
                default -> { }
            }
        }
        if (!ubicadas.containsKey(COL_DOCUMENTO) && !ubicadas.containsKey(COL_ID_DOCUMENTO)) {
            throw new ReglaDeNegocioException(
                    "La tabla no tiene una columna \"Documento\" ni \"Id documento\". "
                            + "Encabezados encontrados: " + String.join(" | ", encabezados));
        }
        return ubicadas;
    }

    /**
     * `completo BIT NOT NULL`: la unica columna propia de SOL_R_IMPLANTACION_DOCUMENTO.
     *
     * Vacio cuenta como NO. La columna es NOT NULL y no hay un tercer estado, asi que una
     * celda en blanco tiene que significar algo: significa "todavia no". Lo contrario --
     * rechazar la fila -- obligaria a llenar las 26 filas de la plantilla para importar una.
     */
    private boolean leerCompleto(String texto) {
        String valor = normalizar(texto);
        if (valor.isBlank() || NEGATIVOS.contains(valor)) {
            return false;
        }
        if (AFIRMATIVOS.contains(valor)) {
            return true;
        }
        throw new ReglaDeNegocioException(
                "No se entiende \"" + texto + "\" en Completo: poné Sí o No");
    }

    /**
     * El texto de la columna Estado del Word -> la fila de MINIFORMEST.
     *
     * Una celda VACIA devuelve null: la columna Estado es opcional en la plantilla y un Word
     * que no la traiga no tiene por que rechazar todas sus filas. Un texto que SI vino pero no
     * resuelve si rechaza la fila, porque es un dato equivocado, no un dato ausente.
     */
    private MiniFormEstEty estadoDesdeTexto(String textoEstado) {
        if (textoEstado == null || textoEstado.isBlank()) {
            return null;
        }
        return miniFormEstRepository.findPorEstado(normalizar(textoEstado))
                .orElseThrow(() -> new ReglaDeNegocioException(
                        "\"" + textoEstado + "\" no está en el catálogo de estados"));
    }

    /** El id que vuelve del front al confirmar. Nulo es valido: la columna es nullable. */
    private MiniFormEstEty estadoDesdeId(Long idEstado) {
        if (idEstado == null) {
            return null;
        }
        return miniFormEstRepository.findById(idEstado)
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe el estado " + idEstado));
    }

    private CatDocumentoEty porNombre(String textoDocumento) {
        return catDocumentoRepository.findPorNombre(normalizar(textoDocumento))
                .orElseThrow(() -> new ReglaDeNegocioException(
                        "\"" + textoDocumento + "\" no está en el catálogo de documentos"));
    }

    /**
     * Resuelve por Id y, si ademas vino el nombre, avisa cuando no coinciden.
     *
     * No es paranoia: la plantilla es ESTATICA -- su tabla es un volcado de CAT_DOCUMENTO
     * hecho a mano -- asi que si el catalogo cambio despues de armarla, el Id y el nombre de
     * una misma fila pueden referirse a cosas distintas. Mejor rechazar esa fila con su
     * motivo que importar en silencio el documento equivocado.
     */
    private CatDocumentoEty porId(String textoId, String textoDocumento) {
        long id;
        try {
            id = Long.parseLong(textoId.trim());
        } catch (NumberFormatException e) {
            throw new ReglaDeNegocioException("\"" + textoId + "\" no es un Id de documento válido");
        }
        CatDocumentoEty documento = catDocumentoRepository.findById(id)
                .orElseThrow(() -> new ReglaDeNegocioException(
                        "No existe el documento de catálogo " + id));
        if (!textoDocumento.isBlank()
                && !normalizar(documento.getDocumento()).equals(normalizar(textoDocumento))) {
            throw new ReglaDeNegocioException(
                    "El Id " + id + " es \"" + documento.getDocumento() + "\" en el catálogo, "
                            + "pero la fila dice \"" + textoDocumento + "\". "
                            + "La plantilla puede estar desactualizada.");
        }
        return documento;
    }

    private SolNImplantacionEty exigirSolicitud(Long solicitudId) {
        return solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
    }

    /** Una columna que no existe en la tabla se lee como celda vacia, no como error. */
    private String celda(List<String> fila, Integer indice) {
        if (indice == null || indice >= fila.size()) {
            return "";
        }
        String valor = fila.get(indice);
        return valor == null ? "" : valor.trim();
    }

    private boolean filaVacia(List<String> fila) {
        return fila.stream().allMatch(c -> c == null || c.isBlank());
    }

    /**
     * Mayusculas, sin acentos y con los espacios colapsados.
     *
     * Hace falta porque lo que entra es texto tipeado en Word: "Solución TI", "SOLUCION  TI"
     * y "solucion ti" tienen que ser el mismo encabezado.
     *
     * OJO con una asimetria: los @Query de los repositorios comparan contra
     * UPPER(TRIM(...)), que NO saca acentos. Asi que un nombre de catalogo con acento
     * ("Implantación") no va a casar con el texto normalizado de aca ("IMPLANTACION"). Si
     * aparece, se arregla sacando el acento de la fila del catalogo o agregando un REPLACE al
     * @Query; no se resuelve solo.
     */
    private String normalizar(String texto) {
        if (texto == null) {
            return "";
        }
        String sinAcentos = Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        return sinAcentos.trim().replaceAll("\\s+", " ").toUpperCase(Locale.ROOT);
    }

    private byte[] decodificar(String base64) {
        try {
            String limpio = base64.contains(",") ? base64.substring(base64.indexOf(',') + 1) : base64;
            return Base64.getDecoder().decode(limpio.trim());
        } catch (IllegalArgumentException e) {
            throw new ReglaDeNegocioException("El archivo no llegó en base64 válido");
        }
    }
}
