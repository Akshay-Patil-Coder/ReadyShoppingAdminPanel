import { Injectable, inject } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Injectable()
export class AuthCheckerInterceptor implements HttpInterceptor {
  private router = inject(Router);
  private isAlertShown = false;

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('access_token')
    let clonedRequest = req;
    if (!req.url.toLowerCase().includes('ifsc.razorpay.com'))
      if (token) {
        clonedRequest = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      }

    return next.handle(clonedRequest).pipe(
      catchError((error: HttpErrorResponse) => {
        // Offline
        if (!navigator.onLine) {
          this.showAlert('error', 'Network Error', 'No Internet Connection');
          // this.router.navigate(['/network-error']);
          this.router.navigate(['/maintenance/network-error']);
        }
        else if (error.status == 0) {
          const skipNetworkRedirect =
            req.url.toLowerCase().includes('ifsc.razorpay.com');

          if (!skipNetworkRedirect) {

            this.showAlert(
              'error',
              'Connection Problem',
              'Please check your connection or try again later.'
            );

            this.router.navigate(['/maintenance/network-error']);
          }

        }
        else if (error.status == 401 || error.status == 403) {
          this.showAlert('warning', 'Session Expired', 'Please login again.', true)
            .then(() => {
              localStorage.clear();
              this.router.navigate(['/login']);
            })
            .catch(() => {
              localStorage.clear();
              this.router.navigate(['/login']);
            });
        }


        return throwError(() => error);
      })
    );
  }

  private showAlert(icon: 'error' | 'warning' | 'info' | 'success', title: string, text: string, requireConfirm = false) {
    if (this.isAlertShown) return Promise.resolve(null);
    this.isAlertShown = true;

    const opts: any = { icon, title, text };
    if (requireConfirm) opts.confirmButtonText = 'OK';
    return Swal.fire(opts).finally(() => {
      this.isAlertShown = false;
    });
  }
}
