import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-callback',
  standalone: true,
  template: '<div><h2>Processing login...</h2></div>'
})
export class CallbackComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkAuthAndRedirect();
  }

  private checkAuthAndRedirect() {
    if (this.authService.isDoneLoading) {
      if (this.authService.isAuthenticated) {
        console.log('Auth successful, redirecting to movies');
        this.router.navigate(['/movies']);
      } else {
        console.log('Auth failed, redirecting to home');
        this.router.navigate(['/']);
      }
    } else {
      // Wait for OAuth to finish processing
      setTimeout(() => this.checkAuthAndRedirect(), 100);
    }
  }
}
