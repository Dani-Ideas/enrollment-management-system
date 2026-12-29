package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionChecklistEty;

import java.util.List;

@Repository
public interface ImplantacionChecklistRepository extends CrudRepository<ImplantacionChecklistEty, Long> {
    @Query("SELECT c FROM ImplantacionChecklistEty c WHERE c.idImplantacion.id = :solicitudId")
    List<ImplantacionChecklistEty> findByImplatacionId(@Param("solicitudId") Long solicitudId);
}
