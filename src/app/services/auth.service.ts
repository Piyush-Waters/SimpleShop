import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

// Singleton Service: providedIn: 'root' means Angular creates only ONE instance for the whole app.
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // BehaviorSubject holds the current login state and emits updates to subscribers (Observables).
  private loggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$: Observable<boolean> = this.loggedInSubject.asObservable();

  private currentUserEmail = '';

  // Strict credential check: only email = abc@w.com and password = 12345 can log in.
  login(email: string, password: string): boolean {
    if (email === 'abc@w.com' && password === '12345') {
      this.currentUserEmail = email;
      this.loggedInSubject.next(true);
      return true;
    }
    return false;
  }

  logout(): void {
    this.currentUserEmail = '';
    this.loggedInSubject.next(false);
  }

  isAuthenticated(): boolean {
    return this.loggedInSubject.value;
  }

  getUserEmail(): string {
    return this.currentUserEmail;
  }
}
