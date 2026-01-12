package com.medinsight.patient.repository;

import com.medinsight.patient.entity.RendezVous;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RendezVousRepository extends JpaRepository<RendezVous, Long> {
    List<RendezVous> findByPatientId(Long patientId);
    List<RendezVous> findByMedecinId(String medecinId);
    List<RendezVous> findByPatientUserId(String userId);
}
