import { Injectable } from '@angular/core';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';
import { Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _isDoneLoading = false;

  constructor(
    private oauthService: OAuthService,
    private router: Router
  ) {
    this.configureOAuth();
  }

  public get isDoneLoading(): boolean {
    return this._isDoneLoading;
  }

  private configureOAuth() {
    const authConfig: AuthConfig = {
      // IdentityServer URL
      issuer: 'https://localhost:5005',

      // URL of the SPA to redirect the user to after login
      redirectUri: window.location.origin + '/callback',

      // URL to redirect after logout
      postLogoutRedirectUri: window.location.origin,

      // URL of the SPA to redirect the user after silent refresh
      silentRefreshRedirectUri: window.location.origin + '/silent-refresh.html',

      // The SPA's id (registered with IdentityServer)
      clientId: 'movie_angular_client',

      // Set the scope for the permissions the client should request
      scope: 'openid profile email roles movieAPI',

      // Response type for Authorization Code flow with PKCE
      responseType: 'code',

      // Disable at_hash check because IdentityServer doesn't include it with code flow
      disableAtHashCheck: true,

      // Show debug information
      showDebugInformation: true,

      // Automatically try to refresh token
      sessionChecksEnabled: false,

      // Request access token with user claims
      requestAccessToken: true
    };

    this.oauthService.configure(authConfig);
    this.oauthService.setupAutomaticSilentRefresh();

    // Listen to token events
    this.oauthService.events
      .pipe(filter((e: any) => e.type === 'token_received'))
      .subscribe(() => {
        console.log('Token received, loading user info');
        this.oauthService.loadUserProfile();
      });

    // Load Discovery Document
    this.oauthService.loadDiscoveryDocumentAndTryLogin().then(() => {
      this._isDoneLoading = true;
      if (this.oauthService.hasValidAccessToken()) {
        console.log('User is authenticated');
        console.log('Identity Claims:', this.oauthService.getIdentityClaims());
      }
    });
  }

  public login() {
    this.oauthService.initCodeFlow();
  }

  public logout() {
    this.oauthService.logOut();
  }

  public get isAuthenticated(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  public get accessToken(): string {
    return this.oauthService.getAccessToken();
  }

  public get identityClaims(): any {
    return this.oauthService.getIdentityClaims();
  }

  public get userName(): string {
    const claims = this.identityClaims;
    return claims ? claims['given_name'] || claims['name'] : '';
  }

  public get userRole(): string {
    const claims = this.identityClaims;
    return claims ? claims['role'] : '';
  }

  public get isAdmin(): boolean {
    return this.userRole === 'admin';
  }

  public async getUserInfo(): Promise<any> {
    try {
      const userInfoEndpoint = this.oauthService.issuer + '/connect/userinfo';
      const token = this.accessToken;

      const response = await fetch(userInfoEndpoint, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user info');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user info:', error);
      throw error;
    }
  }
}
