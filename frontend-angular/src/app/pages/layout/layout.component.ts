import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">BookService</div>
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/appointments" routerLinkActive="active">Citas</a>
          <a routerLink="/clients" routerLinkActive="active">Clientes</a>
          <a routerLink="/services" routerLinkActive="active">Servicios</a>
          <a routerLink="/users" routerLinkActive="active">Usuarios</a>
        </nav>
      </aside>
      <div class="content">
        <header class="topbar">
          <span>Hola, <strong>{{ auth.userName }}</strong></span>
          <button class="btn btn-ghost" (click)="auth.logout()">Cerrar sesión</button>
        </header>
        <main class="main"><router-outlet></router-outlet></main>
      </div>
    </div>
  `,
})
export class LayoutComponent {
  constructor(public auth: AuthService) {}
}