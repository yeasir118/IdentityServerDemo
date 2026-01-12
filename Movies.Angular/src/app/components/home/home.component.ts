import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {
    // If already authenticated, redirect to movies
    if (this.authService.isAuthenticated) {
      this.router.navigate(['/movies']);
    }
  }

  login() {
    this.authService.login();
  }
}
