package com.example.banque.repositories;

import com.example.banque.entities.Transaction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findAllByOrderByDateDescIdDesc();
    List<Transaction> findByCompteIdOrderByDateDescIdDesc(Long compteId);
    boolean existsByCompteId(Long compteId);
}
