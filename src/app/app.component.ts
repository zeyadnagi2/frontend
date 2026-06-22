import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { RuntimeErrorService } from './core/services/runtime-error.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly runtimeErrorService = inject(RuntimeErrorService);

  readonly runtimeError = computed(() => this.runtimeErrorService.latestError());

  clearRuntimeError(): void {
    this.runtimeErrorService.clear();
  }
}
