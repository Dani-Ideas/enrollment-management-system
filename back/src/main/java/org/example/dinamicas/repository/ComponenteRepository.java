package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplComponenteEty;

@Repository
public interface ComponenteRepository extends CrudRepository<ImplComponenteEty, Long> {
}
