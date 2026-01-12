import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-details.component.html',
  styleUrls: ['./movie-details.component.css']
})
export class MovieDetailsComponent implements OnInit {
  movie: Movie | null = null;
  loading: boolean = true;
  error: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadMovie(+id);
    }
  }

  loadMovie(id: number) {
    this.ngZone.run(() => {
      this.loading = true;
      this.cdr.detectChanges();
    });

    this.movieService.getMovie(id).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.movie = data;
          this.loading = false;
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Error loading movie:', err);
        this.ngZone.run(() => {
          this.error = 'Failed to load movie details.';
          this.loading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  goBack() {
    this.router.navigate(['/movies']);
  }

  editMovie() {
    if (this.movie) {
      this.router.navigate(['/movies/edit', this.movie.id]);
    }
  }

  deleteMovie() {
    if (this.movie && confirm('Are you sure you want to delete this movie?')) {
      this.movieService.deleteMovie(this.movie.id).subscribe({
        next: () => {
          this.router.navigate(['/movies']);
        },
        error: (err) => {
          console.error('Error deleting movie:', err);
          alert('Failed to delete movie. Please try again.');
        }
      });
    }
  }
}
