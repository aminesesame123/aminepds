package com.medinsight.auth.repository;

import com.medinsight.auth.entity.Medecin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedecinRepository extends JpaRepository<Medecin, String> {
}
