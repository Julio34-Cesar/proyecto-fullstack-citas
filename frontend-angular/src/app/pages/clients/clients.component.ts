import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <h1>Clientes</h1>
    <div class="toolbar">
      <input style="max-width:280px" [(ngModel)]="q" (input)="load()" placeholder="Buscar por nombre, correo o teléfono" />
      <button class="btn" (click)="openNew()">+ Nuevo cliente</button>
    </div>

    <form class="card" *ngIf="showForm" [formGroup]="form" (ngSubmit)="save()">
      <h3>{{ editingId ? 'Editar' : 'Nuevo' }} cliente</h3>
      <div class="form-grid">
        <div>
          <label>Nombre *</label>
          <input formControlName="name" />
          <div class="err" *ngIf="form.controls.name.touched && form.controls.name.invalid">Obligatorio</div>
        </div>
        <div><label>Teléfono</label><input formControlName="phone" /></div>
        <div>
          <label>Correo</label>
          <input formControlName="email" />
          <div class="err" *ngIf="form.controls.email.invalid">Correo inválido</div>
        </div>
        <div><label>Notas</label><input formControlName="notes" /></div>
      </div>
      <div class="err" *ngIf="error">{{ error }}</div>
      <div class="actions">
        <button class="btn" type="submit">Guardar</button>
        <button class="btn btn-ghost" type="button" (click)="showForm = false">Cancelar</button>
      </div>
    </form>

    <div class="card">
      <table>
        <thead><tr><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Notas</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let c of items">
            <td>{{ c.name }}</td><td>{{ c.phone }}</td><td>{{ c.email }}</td><td>{{ c.notes }}</td>
            <td class="row-actions">
              <button class="btn btn-sm" (click)="edit(c)">Editar</button>
              <button class="btn btn-sm btn-danger" (click)="remove(c)">Eliminar</button>
            </td>
          </tr>
          <tr *ngIf="items.length === 0"><td colspan="5" class="muted">Sin resultados</td></tr>
        </tbody>
      </table>
    </div>
  `,
})
export class ClientsComponent implements OnInit {
  items: any[] = [];
  q = '';
  showForm = false;
  editingId: string | null = null;
  error = '';

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    phone: [''],
    email: ['', Validators.email],
    notes: [''],
  });

  constructor(private api: ApiService, private fb: FormBuilder) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.list('clients', { q: this.q }).subscribe((r) => (this.items = r));
  }

  openNew() {
    this.editingId = null;
    this.form.reset();
    this.error = '';
    this.showForm = true;
  }

  edit(c: any) {
    this.editingId = c._id;
    this.form.patchValue({
      name: c.name || '',
      phone: c.phone || '',
      email: c.email || '',
      notes: c.notes || '',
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
      ? this.api.update('clients', this.editingId, body)
      : this.api.create('clients', body);
    req.subscribe({
      next: () => {
        this.showForm = false;
        this.load();
      },
      error: (e) => (this.error = e.error && e.error.message ? e.error.message : 'Error'),
    });
  }

  remove(c: any) {
    if (confirm(`¿Eliminar a ${c.name}?`)) {
      this.api.remove('clients', c._id).subscribe(() => this.load());
    }
  }
}