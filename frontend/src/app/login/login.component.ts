import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  username = '';
  password = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    if (this.username && this.password) {

      this.loading = true;

      this.authService.login(this.username, this.password).subscribe({
        next: () => {
          this.router.navigate(['/cats']);
        },

        error: () => {
          alert('Ошибка входа');
          this.loading = false;
        }
      });
    }
  }
}