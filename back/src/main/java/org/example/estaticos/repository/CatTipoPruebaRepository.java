package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.CatTipoPruebaEty;

@Repository
public interface CatTipoPruebaRepository extends CrudRepository<CatTipoPruebaEty, Long> {
}
