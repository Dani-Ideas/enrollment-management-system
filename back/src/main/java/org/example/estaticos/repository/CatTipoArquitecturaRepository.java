package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.CatTipoArquitecturaEty;

// 📋 PLANTILLAS DE CHECKLIST -- Repositorio del catalogo de arquitecturas.

@Repository
public interface CatTipoArquitecturaRepository extends CrudRepository<CatTipoArquitecturaEty, Long> {
}
