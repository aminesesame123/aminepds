package com.medinsight.auth.repository;

import com.medinsight.auth.entity.Administrateur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdministrateurRepository extends JpaRepository<Administrateur, String> {
}
