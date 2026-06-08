import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="page-unauthorized">
      <h1>Access Denied</h1>
      <p>You don't have the required role to view this page.</p>
      <a routerLink="/">← Back to Home</a>
    </main>
  `,
})
export class UnauthorizedComponent {}
