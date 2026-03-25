import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ConfigService } from '../../../core/services/config.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastController);
  private configService = inject(ConfigService);

  step: 'login' | 'register' = 'login';
  loginForm!: FormGroup;
  registerForm!: FormGroup;
  isLoading = false;

  demos = [
    { label: 'Recepcionista', cedula: '1234567890', password: 'recep123' },
    { label: 'Dueño', cedula: '0987654321', password: 'dueno123' },
    { label: 'Cliente', cedula: '1111111111', password: 'cliente123' },
  ];

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cedula: ['', [Validators.required, Validators.minLength(6)]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      confirmPassword: ['', Validators.required]
    });

    const user = this.auth.getCurrentUser();
    if (user) this.navigateByRole(user.rol);
  }

  doLogin(): void {
    if (this.loginForm.invalid) return;
    const cedula = this.loginForm.value.cedula.trim();
    const password = this.loginForm.value.password;

    if (!this.auth.cedulaExists(cedula)) {
      this.step = 'register';
      return;
    }

    if (this.configService.isBlacklisted(cedula)) {
      this.showToast('Tu cuenta está bloqueada. Contacta al administrador.', 'danger');
      return;
    }

    this.isLoading = true;
    const user = this.auth.login(cedula, password);
    this.isLoading = false;
    if (user) {
      this.navigateByRole(user.rol);
    } else {
      this.showToast('Contraseña incorrecta', 'danger');
    }
  }

  doRegister(): void {
    if (this.registerForm.invalid) return;
    const { nombre, password, confirmPassword } = this.registerForm.value;
    if (password !== confirmPassword) {
      this.showToast('Las contraseñas no coinciden', 'danger');
      return;
    }
    const cedula = this.loginForm.value.cedula.trim();

    if (this.configService.isBlacklisted(cedula)) {
      this.showToast('Tu cédula está bloqueada. Contacta al administrador.', 'danger');
      return;
    }

    const user = this.auth.register(cedula, nombre.trim(), password, 'cliente');
    this.showToast(`Bienvenido, ${user.nombre}!`, 'success');
    this.navigateByRole(user.rol);
  }

  useDemo(demo: { cedula: string; password: string }): void {
    this.loginForm.patchValue({ cedula: demo.cedula, password: demo.password });
  }

  goBack(): void {
    this.step = 'login';
    this.registerForm.reset();
  }

  private navigateByRole(rol: string): void {
    if (rol === 'cliente') this.router.navigateByUrl('/cliente/tabs/inicio');
    else if (rol === 'recepcionista') this.router.navigateByUrl('/recepcionista/tabs/panel');
    else if (rol === 'dueno') this.router.navigateByUrl('/dueno/tabs/dashboard');
  }

  private async showToast(message: string, color: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2500, color, position: 'bottom' });
    await t.present();
  }
}
