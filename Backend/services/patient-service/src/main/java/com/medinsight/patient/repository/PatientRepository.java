package com.medinsight.patient.repository;

import com.medinsight.patient.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByUserId(String userId);
    Optional<Patient> findByEmail(String email);
}
