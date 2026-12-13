package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.CatEtapaImplantacionEty;

@Repository
public interface CatEtapaImplantacionRepository extends CrudRepository<CatEtapaImplantacionEty, Long> {
}
