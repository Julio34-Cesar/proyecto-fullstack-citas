import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Usuarios</h1>
    <div class="card">
      <table>
        <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Registrado</th></tr></thead>
        <tbody>
          <tr *ngFor="let u of items">
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>
              <span class="badge" [class.b-confirmada]="u.role === 'admin'" [class.b-pendiente]="u.role !== 'admin'">{{ u.role }}</span>
            </td>
            <td>{{ u.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
          </tr>
          <tr *ngIf="items.length === 0"><td colspan="4" class="muted">Sin usuarios</td></tr>
        </tbody>
      </table>
    </div>
  `,
})
export class UsersComponent implements OnInit {
  items: any[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.list('users').subscribe((r) => (this.items = r));
  }
}