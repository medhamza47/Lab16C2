package com.example.banque.repositories;

import com.example.banque.entities.Compte;
import com.example.banque.entities.TypeCompte;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CompteRepository extends JpaRepository<Compte, Long> {
    List<Compte> findByTypeOrderByIdAsc(TypeCompte type);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Compte c where c.id = :id")
    Optional<Compte> findForUpdate(@Param("id") Long id);
}
