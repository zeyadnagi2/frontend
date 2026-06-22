import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { UserRole, AccountType, LoginRequest } from '../models';
import { AuthApiService } from './auth-api.service';

export interface UserSession {
  username: string;
  name: string;
  role: UserRole;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<UserSession | null>(null);
  public currentUser$: Observable<UserSession | null> = this.currentUserSubject.asObservable();

  constructor(private authApiService: AuthApiService) {
    const savedUser = localStorage.getItem('express_user_session');
    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('express_user_session');
      }
    }
  }

  public get currentUserValue(): UserSession | null {
    return this.currentUserSubject.value;
  }

  login(usernameOrRequest: string | LoginRequest, role?: UserRole): Observable<UserSession> {
    if (typeof usernameOrRequest === 'string') {
      // Classic role switching usage from topbar
      const mappedAccountType: AccountType = 
        role === UserRole.Customer ? 'Customer' : 
        role === UserRole.Courier ? 'Courier' : 'Admin';

      const payload: LoginRequest = {
        accountType: mappedAccountType,
        username: usernameOrRequest,
        password: 'password'
      };

      return this.authApiService.login(payload).pipe(
        map(res => {
          const session = res.data;
          if (role) {
            session.role = role;
          }
          localStorage.setItem('express_user_session', JSON.stringify(session));
          this.currentUserSubject.next(session);
          return session;
        })
      );
    } else {
      // Unified login usage
      return this.authApiService.login(usernameOrRequest).pipe(
        map(res => {
          const session = res.data;
          localStorage.setItem('express_user_session', JSON.stringify(session));
          this.currentUserSubject.next(session);
          return session;
        })
      );
    }
  }

  logout(): void {
    localStorage.removeItem('express_user_session');
    this.currentUserSubject.next(null);
  }

  hasRole(allowedRoles: UserRole[]): boolean {
    const user = this.currentUserValue;
    if (!user) return false;
    return allowedRoles.includes(user.role);
  }

  isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }
}

