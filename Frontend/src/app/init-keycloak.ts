import { KeycloakService } from 'keycloak-angular';
import { environment } from '../environments/environment';

export function initializeKeycloak(keycloak: KeycloakService) {
    return () => {
        const token = localStorage.getItem('access_token');
        const refreshToken = localStorage.getItem('refresh_token');

        const options: any = {
            config: {
                url: environment.keycloak.url,
                realm: environment.keycloak.realm,
                clientId: environment.keycloak.clientId
            },
            initOptions: {
                checkLoginIframe: false,
                token: token || undefined,
                refreshToken: refreshToken || undefined,
            },
            enableBearerInterceptor: true,
            bearerPrefix: 'Bearer',
            bearerExcludedUrls: ['/assets', '/clients/public', '/auth/login', '/auth/register']
        };

        if (token) {
            options.initOptions.onLoad = 'check-sso';
            options.initOptions.silentCheckSsoRedirectUri = window.location.origin + '/silent-check-sso.html';
        }

        return keycloak.init(options);
    };
}
