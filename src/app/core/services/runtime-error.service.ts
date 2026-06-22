import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'frontend_runtime_error';

@Injectable({
  providedIn: 'root'
})
export class RuntimeErrorService {
  readonly latestError = signal<string | null>(this.readStoredError());

  report(error: unknown): void {
    const message = this.formatError(error);
    this.latestError.set(message);
    try {
      sessionStorage.setItem(STORAGE_KEY, message);
    } catch {}
  }

  clear(): void {
    this.latestError.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  private readStoredError(): string | null {
    try {
      return sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private formatError(error: unknown): string {
    if (error instanceof Error) {
      return `${error.name}: ${error.message}`;
    }

    if (typeof error === 'string') {
      return error;
    }

    try {
      return JSON.stringify(error);
    } catch {
      return 'Unknown runtime error';
    }
  }
}
