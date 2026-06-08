import { Injectable, inject, Signal, computed } from '@angular/core';
import Keycloak from 'keycloak-js';
import {
  KEYCLOAK_EVENT_SIGNAL,
  KeycloakEventType,
  typeEventArgs,
  ReadyArgs,
} from 'keycloak-angular';

export interface UserProfile {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = inject(Keycloak);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);

  /**
   * Reactive signal that reflects the current authentication state.
   * Updates automatically on Keycloak lifecycle events — no subscriptions needed.
   */
  readonly isAuthenticated: Signal<boolean> = computed(() => {
    const event = this.keycloakSignal();
    switch (event.type) {
      case KeycloakEventType.Ready:
        return typeEventArgs<ReadyArgs>(event.args);
      case KeycloakEventType.AuthSuccess:
        return true;
      case KeycloakEventType.AuthLogout:
      case KeycloakEventType.AuthRefreshError:
      case KeycloakEventType.AuthError:
        return false;
      default:
        return this.keycloak.authenticated ?? false;
    }
  });

  async login(redirectPath = '/dashboard'): Promise<void> {
    await this.keycloak.login({
      redirectUri: `${window.location.origin}${redirectPath}`,
    });
  }

  async logout(): Promise<void> {
    await this.keycloak.logout({
      redirectUri: window.location.origin,
    });
  }

  async getProfile(): Promise<UserProfile | null> {
    if (!this.keycloak.authenticated) return null;

    const profile = await this.keycloak.loadUserProfile();
    return {
      username: profile.username ?? '',
      email: profile.email ?? '',
      firstName: profile.firstName ?? '',
      lastName: profile.lastName ?? '',
      roles: this.getRoles(),
    };
  }

  getRoles(): string[] {
    return this.keycloak.realmAccess?.roles ?? [];
  }

  hasRole(role: string): boolean {
    return this.keycloak.hasRealmRole(role);
  }

  hasAnyRole(...roles: string[]): boolean {
    return roles.some(role => this.keycloak.hasRealmRole(role));
  }
}
