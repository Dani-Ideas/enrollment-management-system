package org.example.comun;

import jakarta.data.repository.CrudRepository;

import java.util.List;

public abstract class CrudServiceBase<E, K, REQ, RES> {
    protected abstract CrudRepository<E, K> repository();
    protected abstract RequestResponseMapper<E, REQ, RES> mapper();

    public List<RES> listar() {
        return mapper().toDtoList(repository().findAll().toList());
    }

    public RES buscarPorId(K id) {
        return mapper().toDto(obtener(id));
    }

    public RES crear(REQ dto) {
        return mapper().toDto(repository().insert(mapper().toEntity(dto)));
    }

    public RES actualizar(K id, REQ dto) {
        E existente = obtener(id);
        mapper().actualizarDesde(existente, dto);
        return mapper().toDto(repository().update(existente));
    }

    public void eliminar(K id) {
        repository().delete(obtener(id));
    }

    protected abstract String mensajeNoEncontrado(K id);

    protected E obtener(K id) {
        return repository().findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(mensajeNoEncontrado(id)));
    }
}
