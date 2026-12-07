import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { AuthService, CREDENCIALS_PROVA } from '../../services/auth.service';

// Pàgina d'accés (ruta /login?returnUrl=...).
// Quan el guard m'envia aquí, a la URL hi ha la ruta on volia anar.
// Si les credencials són bones, hi torno amb navigateByUrl.
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly credencials = CREDENCIALS_PROVA;
  readonly error = signal<string | null>(null);

  readonly returnUrl = toSignal(this.route.queryParamMap.pipe(map((params) => urlSegura(params.get('returnUrl')))), {
    initialValue: urlSegura(this.route.snapshot.queryParamMap.get('returnUrl')),
  });

  readonly form = this.fb.nonNullable.group({
    usuari: ['', Validators.required],
    contrasenya: ['', Validators.required],
  });

  mostrarError(camp: 'usuari' | 'contrasenya'): boolean {
    const control = this.form.controls[camp];
    return control.invalid && (control.dirty || control.touched);
  }

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { usuari, contrasenya } = this.form.getRawValue();
    if (!this.auth.login(usuari, contrasenya)) {
      this.error.set("L'usuari o la contrasenya no són correctes. Torna-ho a provar.");
      this.form.controls.contrasenya.reset();
      return;
    }
    this.error.set(null);
    // Torno a la ruta que havia demanat (o a la gestió si he entrat directament a /login).
    this.router.navigateByUrl(this.returnUrl() ?? '/gestio');
  }

  sortir(): void {
    this.auth.logout();
    this.router.navigate(['/tasques']);
  }
}

// Només accepto rutes internes de l'app ("/gestio/nova").
// Una cosa com "https://web-dolenta.com" o "//web-dolenta.com" la ignoro,
// perquè si no algú podria fer un enllaç de login que et porti a una altra web.
export function urlSegura(url: string | null): string | null {
  return url && url.startsWith('/') && !url.startsWith('//') ? url : null;
}
