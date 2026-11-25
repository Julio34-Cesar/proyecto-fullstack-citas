import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Dashboard</h1>
    <ng-container *ngIf="stats">
      <div class="grid">
        <div class="card stat"><span>Clientes</span><strong>{{ stats.clients }}</strong></div>
        <div class="card stat"><span>Usuarios</span><strong>{{ stats.users }}</strong></div>
        <div class="card stat"><span>Servicios</span><strong>{{ stats.services }}</strong></div>
        <div class="card stat"><span>Citas de hoy</span><strong>{{ stats.todayAppointments }}</strong></div>
      </div>

      <div class="card">
        <h3>Citas por estado</h3>
        <div class="bar-row" *ngFor="let st of statuses">
          <span class="bar-label">{{ st }}</span>
          <div class="bar-track">
            <div class="bar-fill" [ngClass]="'b-' + st" [style.width.%]="pct(st)"></div>
          </div>
          <strong>{{ count(st) }}</strong>
        </div>
      </div>

      <div class="card">
        <h3>Citas recientes</h3>
        <table>
          <thead>
            <tr><th>Cliente</th><th>Servicio</th><th>Fecha</th><th>Estado</th><th>Monto</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let r of stats.recent">
              <td>{{ r.client ? r.client.name : '' }}</td>
              <td>{{ r.service ? r.service.name : '' }}</td>
              <td>{{ r.date }} {{ r.time }}</td>
              <td><span class="badge" [ngClass]="'b-' + r.status">{{ r.status }}</span></td>
              <td>S/ {{ r.service ? r.service.price : 0 }}</td>
            </tr>
            <tr *ngIf="stats.recent.length === 0"><td colspan="5" class="muted">Aún no hay citas</td></tr>
          </tbody>
        </table>
      </div>
    </ng-container>
  `,
})
export class DashboardComponent implements OnInit {
  stats: any = null;
  statuses = ['pendiente', 'confirmada', 'completada', 'cancelada'];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.stats().subscribe((s) => (this.stats = s));
  }

  count(st: string): number {
    if (!this.stats) return 0;
    const found = this.stats.byStatus.find((b: any) => b._id === st);
    return found ? found.total : 0;
  }

  pct(st: string): number {
    const max = Math.max(1, ...this.statuses.map((x) => this.count(x)));
    return (this.count(st) / max) * 100;
  }
}