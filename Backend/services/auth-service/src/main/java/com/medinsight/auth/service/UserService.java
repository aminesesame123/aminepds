package com.medinsight.auth.service;

import com.medinsight.auth.entity.*;
import com.medinsight.auth.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UtilisateurRepository utilisateurRepository;
    private final AdministrateurRepository administrateurRepository;
    private final SecretaireGeneralRepository secretaireGeneralRepository;
    private final PatientRepository patientRepository;
    private final MedecinRepository medecinRepository;

    public List<Utilisateur> getAllUsers() {
        return utilisateurRepository.findAll();
    }

    public List<Medecin> getAllMedecins() {
        return medecinRepository.findAll();
    }

    public Utilisateur getUserById(String id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    @Transactional
    public Administrateur createAdmin(Administrateur admin) {
        admin.setRole("ADMIN");
        return administrateurRepository.save(admin);
    }

    @Transactional
    public SecretaireGeneral createSecretary(SecretaireGeneral secretary) {
        secretary.setRole("SECRETARY");
        return secretaireGeneralRepository.save(secretary);
    }

    @Transactional
    public Patient registerPatient(Patient patient) {
        String kcId = createKeycloakUser(patient, "PATIENT");
        patient.setId(kcId);
        patient.setRole("PATIENT");
        Patient savedPatient = patientRepository.save(patient);
        
        // Synchronize with patient-service
        try {
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            String patientServiceUrl = "http://patient-service:8082/";
            java.util.Map<String, Object> patientProfile = new java.util.HashMap<>();
            patientProfile.put("userId", kcId);
            patientProfile.put("nom", patient.getNom());
            patientProfile.put("prenom", patient.getPrenom());
            patientProfile.put("email", patient.getEmail());
            patientProfile.put("dateNaissance", patient.getDateNaissance());
            patientProfile.put("adresse", patient.getAdresse());
            patientProfile.put("telephone", patient.getTelephone());
            
            restTemplate.postForEntity(patientServiceUrl, patientProfile, Object.class);
        } catch (Exception e) {
            System.err.println("Failed to sync with patient-service: " + e.getMessage());
            // We might want to rollback but for now let's just log
        }
        
        return savedPatient;
    }

    @Transactional
    public Medecin registerMedecin(Medecin medecin) {
        String kcId = createKeycloakUser(medecin, "DOCTOR");
        medecin.setId(kcId);
        medecin.setRole("DOCTOR");
        return medecinRepository.save(medecin);
    }

    private String createKeycloakUser(Utilisateur user, String role) {
        String adminToken = getAdminToken();
        String keycloakUrl = System.getenv("KEYCLOAK_URL");
        String realm = "medinsight";
        
        org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
        
        String usersUrl = keycloakUrl + "/admin/realms/" + realm + "/users";
        java.util.Map<String, Object> kcUser = new java.util.HashMap<>();
        kcUser.put("username", user.getEmail());
        kcUser.put("email", user.getEmail());
        kcUser.put("enabled", true);
        kcUser.put("firstName", user.getPrenom());
        kcUser.put("lastName", user.getNom());
        kcUser.put("credentials", java.util.List.of(
            java.util.Map.of("type", "password", "value", user.getPassword(), "temporary", false)
        ));

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setBearerAuth(adminToken);
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);

        org.springframework.http.HttpEntity<java.util.Map<String, Object>> entity = new org.springframework.http.HttpEntity<>(kcUser, headers);
        
        try {
            org.springframework.http.ResponseEntity<String> response = restTemplate.postForEntity(usersUrl, entity, String.class);
            
            // Extract UUID from Location header
            String location = response.getHeaders().getLocation().getPath();
            String userId = location.substring(location.lastIndexOf("/") + 1);
            
            // Assign Role
            String roleUrl = keycloakUrl + "/admin/realms/" + realm + "/roles/" + role;
            org.springframework.http.ResponseEntity<java.util.Map> roleResponse = restTemplate.exchange(roleUrl, org.springframework.http.HttpMethod.GET, new org.springframework.http.HttpEntity<>(headers), java.util.Map.class);
            java.util.Map roleData = roleResponse.getBody();
            
            String assignUrl = usersUrl + "/" + userId + "/role-mappings/realm";
            restTemplate.postForEntity(assignUrl, new org.springframework.http.HttpEntity<>(java.util.List.of(roleData), headers), String.class);
            
            return userId;
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            System.err.println("Keycloak Error: Status=" + e.getStatusCode() + ", Body=" + e.getResponseBodyAsString());
            throw new RuntimeException("Erreur Keycloak (" + e.getStatusCode() + "): " + e.getResponseBodyAsString());
        } catch (Exception e) {
            System.err.println("Keycloak Unexpected Error: " + e.getMessage());
            throw new RuntimeException("Erreur Keycloak: " + e.getMessage());
        }
    }

    private String getAdminToken() {
        String keycloakUrl = System.getenv("KEYCLOAK_URL");
        org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
        
        org.springframework.util.LinkedMultiValueMap<String, String> map = new org.springframework.util.LinkedMultiValueMap<>();
        map.add("grant_type", "password");
        map.add("client_id", "admin-cli");
        map.add("username", System.getenv("KEYCLOAK_ADMIN"));
        map.add("password", System.getenv("KEYCLOAK_ADMIN_PASSWORD"));

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED);

        org.springframework.http.HttpEntity<org.springframework.util.MultiValueMap<String, String>> request = new org.springframework.http.HttpEntity<>(map, headers);
        
        java.util.Map response = restTemplate.postForObject(keycloakUrl + "/realms/master/protocol/openid-connect/token", request, java.util.Map.class);
        return (String) response.get("access_token");
    }

    @Transactional
    public void deleteUser(String id) {
        utilisateurRepository.deleteById(id);
    }

    @Transactional
    public Utilisateur toggleUserStatus(String id, boolean enabled) {
        Utilisateur user = getUserById(id);
        // Logic for deactivation
        return user;
    }

    public com.medinsight.auth.dto.LoginResponse login(com.medinsight.auth.dto.LoginRequest loginRequest) {
        String url = System.getenv("KEYCLOAK_URL") + "/realms/medinsight/protocol/openid-connect/token";
        org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();

        org.springframework.util.LinkedMultiValueMap<String, String> map = new org.springframework.util.LinkedMultiValueMap<>();
        map.add("grant_type", "password");
        map.add("client_id", "medinsight-client");
        map.add("username", loginRequest.getEmail());
        map.add("password", loginRequest.getPassword());

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED);

        org.springframework.http.HttpEntity<org.springframework.util.MultiValueMap<String, String>> request = new org.springframework.http.HttpEntity<>(map, headers);

        try {
            org.springframework.http.ResponseEntity<java.util.Map> response = restTemplate.postForEntity(url, request, java.util.Map.class);
            java.util.Map<String, Object> body = response.getBody();
            
            return new com.medinsight.auth.dto.LoginResponse(
                (String) body.get("access_token"),
                ((Number) body.get("expires_in")).longValue(),
                ((Number) body.get("refresh_expires_in")).longValue(),
                (String) body.get("refresh_token"),
                (String) body.get("token_type")
            );
        } catch (Exception e) {
            throw new RuntimeException("Échec de l'authentification : " + e.getMessage());
        }
    }
}
