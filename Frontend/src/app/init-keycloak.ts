import { KeycloakService } from 'keycloak-angular';
import { environment } from '../environments/environment';

export function initializeKeycloak(keycloak: KeycloakService) {
    return () => {
        let token = localStorage.getItem('access_token');
        let refreshToken = localStorage.getItem('refresh_token');

        // Robust check for invalid tokens that might have been stored as strings
        if (token === 'undefined' || token === 'null' || (token && token.split('.').length !== 3)) {
            console.warn('Invalid access_token found in localStorage, clearing...');
            localStorage.removeItem('access_token');
            token = null;
        }

        if (refreshToken === 'undefined' || refreshToken === 'null') {
            localStorage.removeItem('refresh_token');
            refreshToken = null;
        }

        const options: any = {
            config: {
                url: environment.keycloak.url,
                realm: environment.keycloak.realm,
                clientId: environment.keycloak.clientId
            },
            initOptions: {
                checkLoginIframe: false,
                onLoad: token ? 'check-sso' : 'none', // Only check SSO if we think we have a token
                token: token || undefined,
                refreshToken: refreshToken || undefined,
            },
            enableBearerInterceptor: true,
            bearerPrefix: 'Bearer',
            bearerExcludedUrls: ['/assets', '/clients/public', '/auth/login', '/auth/register']
        };

        if (token && options.initOptions.onLoad === 'check-sso') {
            options.initOptions.silentCheckSsoRedirectUri = window.location.origin + '/silent-check-sso.html';
        }

        return keycloak.init(options).catch(err => {
            console.error('Keycloak init failed', err);
            // If init fails with existing tokens, clear them and try again or just let it be
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            // We return a resolved promise to allow the app to boot even if auth is broken
            return true;
        });
    };
}
