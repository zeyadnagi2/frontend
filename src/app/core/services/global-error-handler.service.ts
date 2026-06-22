import { ErrorHandler, Injectable, inject } from '@angular/core';
import { RuntimeErrorService } from './runtime-error.service';

@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
  private readonly runtimeErrorService = inject(RuntimeErrorService);

  handleError(error: unknown): void {
    this.runtimeErrorService.report(error);
    console.error(error);
  }
}
