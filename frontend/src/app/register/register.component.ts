import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  username = '';
  password = '';
  confirmPassword = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    if (this.username && this.password && this.password === this.confirmPassword) {
      this.loading = true;
      this.authService.register(this.username, this.password).subscribe({
        next: () => {
          alert('Регистрация успешна! Теперь войдите в систему.');
          this.router.navigate(['/login']);
        },
        error: () => {
          alert('Ошибка регистрации');
          this.loading = false;
        }
      });
    }
  }
}