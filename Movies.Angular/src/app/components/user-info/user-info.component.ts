import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-info',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-info.component.html',
  styleUrls: ['./user-info.component.css']
})
export class UserInfoComponent implements OnInit {
  userInfo: any = null;
  loading: boolean = true;
  error: string = '';

  constructor(
    public authService: AuthService,
    private router: Router,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isAdmin) {
      this.router.navigate(['/movies']);
      return;
    }
    this.loadUserInfo();
  }

  async loadUserInfo() {
    try {
      this.ngZone.run(() => {
        this.loading = true;
        this.cdr.detectChanges();
      });

      this.userInfo = await this.authService.getUserInfo();

      this.ngZone.run(() => {
        this.loading = false;
        this.cdr.detectChanges();
      });
    } catch (err) {
      console.error('Error loading user info:', err);
      this.ngZone.run(() => {
        this.error = 'Failed to load user information.';
        this.loading = false;
        this.cdr.detectChanges();
      });
    }
  }

  goBack() {
    this.router.navigate(['/movies']);
  }
}
