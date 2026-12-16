package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReglaDeNegocioException;
import org.example.dinamicas.dto.PlantillaDocumentoWordDto;
import org.example.dinamicas.dto.PlantillaDocumentoWordRequestDto;
import org.example.dinamicas.model.PlantillaDocumentoWordEty;
import org.example.dinamicas.repository.PlantillaDocumentoWordRepository;
import org.example.dinamicas.service.PlantillaDocumentoWordService;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

@Stateless
public class PlantillaDocumentoWordServiceImpl implements PlantillaDocumentoWordService {
    /** Tope de subida. Una plantilla de tabla no se acerca ni de lejos. */
    private static final int MAXIMO_BYTES = 10 * 1024 * 1024;

    /** Los dos primeros bytes de todo ZIP, y un .docx es un ZIP. */
    private static final byte[] FIRMA_ZIP = {0x50, 0x4B};

    @Inject
    private PlantillaDocumentoWordRepository plantillaRepository;

    @Override
    public PlantillaDocumentoWordDto vigenteONulo() {
        List<PlantillaDocumentoWordEty> activas = plantillaRepository.listarActivas();
        return activas.isEmpty() ? null : aDto(activas.get(0));
    }

    @Override
    public List<PlantillaDocumentoWordDto> listar() {
        return plantillaRepository.listarTodas().stream().map(this::aDto).toList();
    }

    @Override
    public byte[] archivoDe(Long id) {
        return plantillaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la plantilla " + id))
                .getArchivo();
    }

    @Override
    public PlantillaDocumentoWordDto guardar(PlantillaDocumentoWordRequestDto dto) {
        byte[] bytes = decodificar(dto.archivoBase64());
        if (bytes.length == 0) {
            throw new ReglaDeNegocioException("El archivo está vacío");
        }
        if (bytes.length > MAXIMO_BYTES) {
            throw new ReglaDeNegocioException("El archivo supera los 10 MB");
        }
        if (!pareceZip(bytes)) {
            throw new ReglaDeNegocioException(
                    "El archivo no es un .docx: no empieza con la firma de un ZIP. "
                            + "Un .doc viejo hay que guardarlo como .docx primero.");
        }

        // No hay DELETE: la plantilla anterior no se borra, se desactiva.
        for (PlantillaDocumentoWordEty activa : plantillaRepository.listarActivas()) {
            activa.setActiva(false);
            plantillaRepository.update(activa);
        }

        PlantillaDocumentoWordEty nueva = new PlantillaDocumentoWordEty();
        nueva.setNombreArchivo(dto.nombreArchivo());
        nueva.setArchivo(bytes);
        nueva.setTamanoBytes(bytes.length);
        nueva.setFechaCarga(LocalDateTime.now());
        nueva.setActiva(true);
        return aDto(plantillaRepository.insert(nueva));
    }

    private byte[] decodificar(String base64) {
        try {
            // Un dataURL del navegador llega como "data:...;base64,XXXX": se corta el prefijo.
            String limpio = base64.contains(",") ? base64.substring(base64.indexOf(',') + 1) : base64;
            return Base64.getDecoder().decode(limpio.trim());
        } catch (IllegalArgumentException e) {
            throw new ReglaDeNegocioException("El archivo no llegó en base64 válido");
        }
    }

    private boolean pareceZip(byte[] bytes) {
        return bytes.length >= 2 && bytes[0] == FIRMA_ZIP[0] && bytes[1] == FIRMA_ZIP[1];
    }

    private PlantillaDocumentoWordDto aDto(PlantillaDocumentoWordEty e) {
        return new PlantillaDocumentoWordDto(
                e.getId(), e.getNombreArchivo(), e.getTamanoBytes(), e.getFechaCarga(), e.isActiva());
    }
}
