import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-form.component.html',
  styleUrls: ['./movie-form.component.css']
})
export class MovieFormComponent implements OnInit {
  movie: Movie = {
    id: 0,
    title: '',
    genre: '',
    owner: '',
    imageUrl: '',
    rating: '',
    releaseDate: new Date()
  };

  isEditMode: boolean = false;
  loading: boolean = false;
  error: string = '';
  pageTitle: string = 'Create Movie';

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
      this.isEditMode = true;
      this.pageTitle = 'Edit Movie';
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
          this.error = 'Failed to load movie.';
          this.loading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  onSubmit() {
    this.ngZone.run(() => {
      this.loading = true;
      this.error = '';
      this.cdr.detectChanges();
    });

    if (this.isEditMode) {
      this.movieService.updateMovie(this.movie.id, this.movie).subscribe({
        next: () => {
          this.ngZone.run(() => {
            this.router.navigate(['/movies']);
          });
        },
        error: (err: any) => {
          console.error('Error updating movie:', err);
          this.ngZone.run(() => {
            this.error = 'Failed to update movie. Please try again.';
            this.loading = false;
            this.cdr.detectChanges();
          });
        }
      });
    } else {
      this.movieService.createMovie(this.movie).subscribe({
        next: () => {
          this.ngZone.run(() => {
            this.router.navigate(['/movies']);
          });
        },
        error: (err: any) => {
          console.error('Error creating movie:', err);
          this.ngZone.run(() => {
            this.error = 'Failed to create movie. Please try again.';
            this.loading = false;
            this.cdr.detectChanges();
          });
        }
      });
    }
  }

  cancel() {
    this.router.navigate(['/movies']);
  }
}
