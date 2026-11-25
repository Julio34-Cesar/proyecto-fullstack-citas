import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <h1>Citas</h1>
    <div class="toolbar">
      <select style="max-width:180px" [(ngModel)]="fStatus" (change)="load()">
        <option value="">Todos los estados</option>
        <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
      </select>
      <input style="max-width:180px" type="date" [(ngModel)]="fDate" (change)="load()" />
      <button class="btn btn-ghost" (click)="clearFilters()">Limpiar</button>
      <button class="btn" (click)="openNew()">+ Nueva cita</button>
    </div>

    <form class="card" *ngIf="showForm" [formGroup]="form" (ngSubmit)="save()">
      <h3>{{ editingId ? 'Editar' : 'Nueva' }} cita</h3>
      <div class="form-grid">
        <div>
          <label>Cliente *</label>
          <select formControlName="client">
            <option value="">Selecciona...</option>
            <option *ngFor="let c of clients" [value]="c._id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label>Servicio *</label>
          <select formControlName="service">
            <option value="">Selecciona...</option>
            <option *ngFor="let s of services" [value]="s._id">{{ s.name }} (S/ {{ s.price }})</option>
          </select>
        </div>
        <div><label>Fecha *</label><input type="date" formControlName="date" /></div>
        <div><label>Hora *</label><input type="time" formControlName="time" /></div>
        <div><label>Notas</label><input formControlName="notes" /></div>
      </div>
      <div class="err" *ngIf="form.touched && form.invalid">Completa cliente, servicio, fecha y hora</div>
      <div class="err" *ngIf="error">{{ error }}</div>
      <div class="actions">
        <button class="btn" type="submit">Guardar</button>
        <button class="btn btn-ghost" type="button" (click)="showForm = false">Cancelar</button>
      </div>
    </form>

    <div class="card">
      <table>
        <thead><tr><th>Cliente</th><th>Servicio</th><th>Fecha</th><th>Hora</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let a of items">
            <td>{{ a.client ? a.client.name : '' }}</td>
            <td>{{ a.service ? a.service.name : '' }}</td>
            <td>{{ a.date }}</td>
            <td>{{ a.time }}</td>
            <td>
              <select class="status-select" [ngClass]="'b-' + a.status" [ngModel]="a.status" (ngModelChange)="changeStatus(a, $event)">
                <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
              </select>
            </td>
            <td class="row-actions">
              <button class="btn btn-sm" (click)="edit(a)">Editar</button>
              <button class="btn btn-sm btn-danger" (click)="remove(a)">Eliminar</button>
            </td>
          </tr>
          <tr *ngIf="items.length === 0"><td colspan="6" class="muted">Sin citas</td></tr>
        </tbody>
      </table>
    </div>
  `,
})
export class AppointmentsComponent implements OnInit {
  items: any[] = [];
  clients: any[] = [];
  services: any[] = [];
  statuses = ['pendiente', 'confirmada', 'completada', 'cancelada'];
  fStatus = '';
  fDate = '';
  showForm = false;
  editingId: string | null = null;
  error = '';

  form = this.fb.nonNullable.group({
    client: ['', Validators.required],
    service: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    notes: [''],
  });

  constructor(private api: ApiService, private fb: FormBuilder) {}

  ngOnInit() {
    this.load();
    this.api.list('clients').subscribe((r) => (this.clients = r));
    this.api.list('services').subscribe((r) => (this.services = r));
  }

  load() {
    this.api
      .list('appointments', { status: this.fStatus, date: this.fDate })
      .subscribe((r) => (this.items = r));
  }

  clearFilters() {
    this.fStatus = '';
    this.fDate = '';
    this.load();
  }

  openNew() {
    this.editingId = null;
    this.form.reset();
    this.error = '';
    this.showForm = true;
  }

  edit(a: any) {
    this.editingId = a._id;
    this.form.patchValue({
      client: a.client ? a.client._id : '',
      service: a.service ? a.service._id : '',
      date: a.date,
      time: a.time,
      notes: a.notes || '',
    });
    this.error = '';
    this.showForm = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const body = this.form.getRawValue();
    const req = this.editingId
      ? this.api.update('appointments', this.editingId, body)
      : this.api.create('appointments', body);
    req.subscribe({
      next: () => {
        this.showForm = false;
        this.load();
      },
      error: (e) => (this.error = e.error && e.error.message ? e.error.message : 'Error al guardar'),
    });
  }

  changeStatus(a: any, status: string) {
    this.api.setStatus(a._id, status).subscribe({
      next: () => (a.status = status),
      error: () => this.load(),
    });
  }

  remove(a: any) {
    if (confirm('¿Eliminar esta cita?')) {
      this.api.remove('appointments', a._id).subscribe(() => this.load());
    }
  }
}