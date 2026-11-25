import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'client';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  user = signal<User | null>(JSON.parse(localStorage.getItem('user') || 'null'));

  constructor(private http: HttpClient, private router: Router) {}

  get token(): string | null {
    return localStorage.getItem('token');
  }

  get isAdmin(): boolean {
    const u = this.user();
    return !!u && u.role === 'admin';
  }

  get userName(): string {
    const u = this.user();
    return u ? u.name : '';
  }

  login(email: string, password: string) {
    return this.http
      .post<{ token: string; user: User }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem('token', res.token);
          localStorage.setItem('user', JSON.stringify(res.user));
          this.user.set(res.user);
        })
      );
  }

  logout(redirect = true) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user.set(null);
    if (redirect) this.router.navigate(['/login']);
  }
}