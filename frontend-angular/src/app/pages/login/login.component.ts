import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-wrap">
      <form class="card login-card" [formGroup]="form" (ngSubmit)="submit()">
        <h1>BookService</h1>
        <p class="muted">Acceso para administradores</p>

        <label>Correo</label>
        <input type="email" formControlName="email" placeholder="admin@citas.com" />
        <div class="err" *ngIf="form.controls.email.touched && form.controls.email.invalid">Ingresa un correo válido</div>

        <label style="margin-top:.8rem">Contraseña</label>
        <input type="password" formControlName="password" />
        <div class="err" *ngIf="form.controls.password.touched && form.controls.password.invalid">Mínimo 6 caracteres</div>

        <div class="err" *ngIf="error" style="margin-top:.8rem">{{ error }}</div>
        <button class="btn" type="submit" style="width:100%;margin-top:1.2rem" [disabled]="loading">
          {{ loading ? 'Ingresando...' : 'Ingresar' }}
        </button>
      </form>
    </div>
  `,
})
export class LoginComponent {
  error = '';
  loading = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.loading = true;
    this.error = '';
    this.auth.login(v.email, v.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.user.role !== 'admin') {
          this.auth.logout(false);
          this.error = 'Esta plataforma es solo para administradores';
          return;
        }
        this.router.navigate(['/dashboard']);
      },
      error: (e) => {
        this.loading = false;
        this.error = e.error && e.error.message ? e.error.message : 'No se pudo conectar con el servidor';
      },
    });
  }
}