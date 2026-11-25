import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <h1>Servicios</h1>
    <div class="toolbar">
      <input style="max-width:280px" [(ngModel)]="q" (input)="load()" placeholder="Buscar servicio" />
      <button class="btn" (click)="openNew()">+ Nuevo servicio</button>
    </div>

    <form class="card" *ngIf="showForm" [formGroup]="form" (ngSubmit)="save()">
      <h3>{{ editingId ? 'Editar' : 'Nuevo' }} servicio</h3>
      <div class="form-grid">
        <div>
          <label>Nombre *</label>
          <input formControlName="name" />
          <div class="err" *ngIf="form.controls.name.touched && form.controls.name.invalid">Obligatorio</div>
        </div>
        <div><label>Descripción</label><input formControlName="description" /></div>
        <div>
          <label>Duración (min) *</label>
          <input type="number" formControlName="durationMin" />
          <div class="err" *ngIf="form.controls.durationMin.invalid">Mínimo 5</div>
        </div>
        <div>
          <label>Precio (S/) *</label>
          <input type="number" formControlName="price" />
          <div class="err" *ngIf="form.controls.price.invalid">Debe ser 0 o más</div>
        </div>
        <div>
          <label>Activo</label>
          <select formControlName="active">
            <option [ngValue]="true">Sí</option>
            <option [ngValue]="false">No</option>
          </select>
        </div>
      </div>
      <div class="err" *ngIf="error">{{ error }}</div>
      <div class="actions">
        <button class="btn" type="submit">Guardar</button>
        <button class="btn btn-ghost" type="button" (click)="showForm = false">Cancelar</button>
      </div>
    </form>

    <div class="card">
      <table>
        <thead><tr><th>Nombre</th><th>Descripción</th><th>Duración</th><th>Precio</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let s of items">
            <td>{{ s.name }}</td><td>{{ s.description }}</td><td>{{ s.durationMin }} min</td><td>S/ {{ s.price }}</td>
            <td>
              <span class="badge" [class.b-completada]="s.active" [class.b-cancelada]="!s.active">
                {{ s.active ? 'activo' : 'inactivo' }}
              </span>
            </td>
            <td class="row-actions">
              <button class="btn btn-sm" (click)="edit(s)">Editar</button>
              <button class="btn btn-sm btn-danger" (click)="remove(s)">Eliminar</button>
            </td>
          </tr>
          <tr *ngIf="items.length === 0"><td colspan="6" class="muted">Sin resultados</td></tr>
        </tbody>
      </table>
    </div>
  `,
})
export class ServicesComponent implements OnInit {
  items: any[] = [];
  q = '';
  showForm = false;
  editingId: string | null = null;
  error = '';

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
    durationMin: [30, [Validators.required, Validators.min(5)]],
    price: [0, [Validators.required, Validators.min(0)]],
    active: [true],
  });

  constructor(private api: ApiService, private fb: FormBuilder) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.list('services', { q: this.q }).subscribe((r) => (this.items = r));
  }

  openNew() {
    this.editingId = null;
    this.form.reset({ name: '', description: '', durationMin: 30, price: 0, active: true });
    this.error = '';
    this.showForm = true;
  }

  edit(s: any) {
    this.editingId = s._id;
    this.form.patchValue({
      name: s.name || '',
      description: s.description || '',
      durationMin: s.durationMin,
      price: s.price,
      active: s.active,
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
      ? this.api.update('services', this.editingId, body)
      : this.api.create('services', body);
    req.subscribe({
      next: () => {
        this.showForm = false;
        this.load();
      },
      error: (e) => (this.error = e.error && e.error.message ? e.error.message : 'Error al guardar'),
    });
  }

  remove(s: any) {
    if (confirm(`¿Eliminar el servicio ${s.name}?`)) {
      this.api.remove('services', s._id).subscribe(() => this.load());
    }
  }
}