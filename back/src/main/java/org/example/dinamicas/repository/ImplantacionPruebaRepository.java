package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.dinamicas.model.SolNImplantacionPruebasIdEty;

import java.util.List;

/**
 * La clave de este repositorio es SolNImplantacionPruebasIdEty, no Long: IMPL_PRUEBAS tiene
 * PK compuesta (ID_IMPLANTACION, ID_TIPO_PRUEBA).
 *
 * Como la clave es un @Embeddable y no un @IdClass, findById() recibe UN objeto y no hay
 * nada raro que resolver: es la misma forma que cualquier repositorio de clave simple. Esa
 * es la razon practica para preferir @EmbeddedId aca, ademas de que es lo que usa produccion.
 *
 * El listado por solicitud va por el campo de la clave y no por la relacion
 * (p.id.idImplantacion y no p.solicitud.id): es la misma columna y se ahorra el join.
 */
@Repository
public interface ImplantacionPruebaRepository extends CrudRepository<ImplantacionPruebaEty, SolNImplantacionPruebasIdEty> {
    @Query("SELECT p FROM ImplantacionPruebaEty p WHERE p.id.idImplantacion = :solicitudId")
    List<ImplantacionPruebaEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
