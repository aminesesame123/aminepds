import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()

# Keycloak settings (use localhost:8880 for host-to-container communication)
KEYCLOAK_URL = "http://localhost:8880"
ADMIN_USER = os.getenv("KEYCLOAK_ADMIN", "admin")
ADMIN_PASS = os.getenv("KEYCLOAK_ADMIN_PASSWORD", "KeycloakAdmin2024!")
REALM_NAME = "medinsight"
CLIENT_ID = "medinsight-client"

def get_admin_token():
    url = f"{KEYCLOAK_URL}/realms/master/protocol/openid-connect/token"
    data = {
        "client_id": "admin-cli",
        "username": ADMIN_USER,
        "password": ADMIN_PASS,
        "grant_type": "password"
    }
    response = requests.post(url, data=data)
    response.raise_for_status()
    return response.json()["access_token"]

def create_realm(token):
    url = f"{KEYCLOAK_URL}/admin/realms"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    realm_data = {
        "realm": REALM_NAME,
        "enabled": True,
        "displayName": "MedInsight Health Platform"
    }
    response = requests.post(url, headers=headers, json=realm_data)
    if response.status_code == 201:
        print(f"Realm '{REALM_NAME}' created successfully.")
    elif response.status_code == 409:
        print(f"Realm '{REALM_NAME}' already exists.")
    else:
        print(f"Failed to create realm: {response.text}")

def create_client(token):
    # Check if client exists
    url_get = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/clients"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    clients = requests.get(url_get, headers=headers).json()
    
    existing_client = next((c for c in clients if c["clientId"] == CLIENT_ID), None)
    
    client_data = {
        "clientId": CLIENT_ID,
        "enabled": True,
        "publicClient": True,
        "directAccessGrantsEnabled": True,
        "rootUrl": "http://localhost:4200",
        "redirectUris": ["http://localhost:4200/*"],
        "webOrigins": ["http://localhost:4200", "*"]
    }
    
    if existing_client:
        client_id_internal = existing_client["id"]
        url_put = f"{url_get}/{client_id_internal}"
        response = requests.put(url_put, headers=headers, json=client_data)
        if response.status_code in [200, 204]:
            print(f"Client '{CLIENT_ID}' updated successfully.")
        else:
            print(f"Failed to update client: {response.text}")
    else:
        response = requests.post(url_get, headers=headers, json=client_data)
        if response.status_code == 201:
            print(f"Client '{CLIENT_ID}' created successfully.")
        else:
            print(f"Failed to create client: {response.text}")

def create_roles(token):
    url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/roles"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    roles = ["ADMIN", "DOCTOR", "PATIENT", "SECRETARY"]
    for role in roles:
        role_data = {"name": role}
        response = requests.post(url, headers=headers, json=role_data)
        if response.status_code == 201:
            print(f"Role '{role}' created successfully.")
        elif response.status_code == 409:
            print(f"Role '{role}' already exists.")

def create_user(token, username, password, firstName, lastName, email, role):
    url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/users"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    user_data = {
        "username": username,
        "enabled": True,
        "email": email,
        "firstName": firstName,
        "lastName": lastName,
        "credentials": [{"type": "password", "value": password, "temporary": False}]
    }
    response = requests.post(url, headers=headers, json=user_data)
    if response.status_code == 201:
        print(f"User '{username}' created successfully.")
        # Assign role
        user_id_url = f"{url}?username={username}"
        uid = requests.get(user_id_url, headers=headers).json()[0]["id"]
        
        role_url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/roles/{role}"
        role_data = requests.get(role_url, headers=headers).json()
        
        assign_url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/users/{uid}/role-mappings/realm"
        requests.post(assign_url, headers=headers, json=[role_data])
        print(f"Assigned {role} role to '{username}'.")
    elif response.status_code == 409:
        print(f"User '{username}' already exists.")

if __name__ == "__main__":
    try:
        print("Authenticating with Keycloak...")
        token = get_admin_token()
        print("Creating Realm...")
        create_realm(token)
        print("Creating Client...")
        create_client(token)
        print("Creating Roles...")
        create_roles(token)
        print("Creating Test Admin User...")
        create_user(token, "admin", "KeycloakAdmin2024!", "Admin", "MedInsight", "admin@medinsight.com", "ADMIN")
        
        print("Creating Test Doctor User...")
        create_user(token, "doctor", "KeycloakAdmin2024!", "Doctor", "Who", "doctor@medinsight.com", "DOCTOR")
        
        # Register doctor in Auth Service DB
        try:
            print("Registering doctor in MedInsight Auth service...")
            reg_url = "http://localhost:8081/register/medecin"
            doc_data = {
                "nom": "Who",
                "prenom": "Doctor",
                "email": "doctor@medinsight.com",
                "password": "KeycloakAdmin2024!",
                "specialite": "Généraliste",
                "telephone": "0123456789"
            }
            requests.post(reg_url, json=doc_data)
        except:
            print("Note: Could not sync doctor to auth-service DB (service might not be ready yet).")

        print("Keycloak initialization complete.")
    except Exception as e:
        print(f"Error initializing Keycloak: {e}")
