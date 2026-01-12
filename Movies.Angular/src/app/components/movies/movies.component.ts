import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';
import { Movie } from '../../models/movie.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movies.component.html',
  styleUrls: ['./movies.component.css']
})
export class MoviesComponent implements OnInit {
  movies: Movie[] = [];
  loading: boolean = true;
  error: string = '';

  constructor(
    private movieService: MovieService,
    public authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    this.waitForAuthAndLoadMovies();
  }

  private waitForAuthAndLoadMovies() {
    if (this.authService.isDoneLoading) {
      if (!this.authService.isAuthenticated) {
        console.log('Not authenticated, redirecting to home');
        this.router.navigate(['/']);
        return;
      }
      console.log('Authenticated, loading movies. Access token:', this.authService.accessToken ? 'Present' : 'Missing');
      this.loadMovies();
    } else {
      // Wait for auth to complete - run inside NgZone
      this.ngZone.run(() => {
        setTimeout(() => this.waitForAuthAndLoadMovies(), 100);
      });
    }
  }

  loadMovies() {
    console.log('Starting to load movies...');
    this.ngZone.run(() => {
      this.loading = true;
      this.error = '';
      this.cdr.detectChanges();
    });

    this.movieService.getMovies().subscribe({
      next: (data) => {
        console.log('Movies loaded successfully:', data);
        this.ngZone.run(() => {
          this.movies = data;
          this.loading = false;
          console.log('Movies set, triggering change detection. Count:', this.movies.length);
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Error loading movies:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.message);
        console.error('Full error:', JSON.stringify(err, null, 2));
        this.ngZone.run(() => {
          this.error = `Failed to load movies. Error: ${err.status} - ${err.statusText || err.message}`;
          this.loading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  viewUserInfo() {
    this.router.navigate(['/user-info']);
  }

  createMovie() {
    this.router.navigate(['/movies/create']);
  }

  viewDetails(id: number) {
    this.router.navigate(['/movies/details', id]);
  }

  editMovie(id: number) {
    this.router.navigate(['/movies/edit', id]);
  }

  deleteMovie(id: number) {
    if (confirm('Are you sure you want to delete this movie?')) {
      this.movieService.deleteMovie(id).subscribe({
        next: () => {
          console.log('Movie deleted successfully');
          this.loadMovies(); // Reload the list
        },
        error: (err) => {
          console.error('Error deleting movie:', err);
          alert('Failed to delete movie. Please try again.');
        }
      });
    }
  }

  logout() {
    this.authService.logout();
  }
}
