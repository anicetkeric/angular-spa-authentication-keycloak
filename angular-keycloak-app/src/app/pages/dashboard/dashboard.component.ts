import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService, UserProfile } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);

  profile = signal<UserProfile | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      this.profile.set(await this.auth.getProfile());
    } catch {
      this.error.set('Failed to load profile. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
