import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map, first, switchMap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from '../global_service/globalservice';
import { Company } from 'src/app/demo/MasterCompanyServices/company';

const Roles = {
  Admin: 'Admin',
  Company: 'Company',
  ServiceProvider: 'Service Provider'
};

@Injectable({
  providedIn: 'root',
})
export class roleGuard implements CanActivate {
  private maxHistory = 5;

  constructor(
    private global: Globalservice,
    private company: Company,
    private router: Router,
    private toaster: ToastrService,

  ) {
    this.trackNavigation();
  }

  private trackNavigation(): void {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const finalUrl = event.urlAfterRedirects || event.url;
        if (finalUrl !== '/login') {
          const storedUrls = this.getStoredUrls();
          if (storedUrls.length >= this.maxHistory) {
            storedUrls.shift();
          }
          if (storedUrls[storedUrls.length - 1] !== finalUrl) {
            storedUrls.push(finalUrl);
            localStorage.setItem('previousUrls', JSON.stringify(storedUrls));
          }
        }
      }
    });
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    if (!localStorage.getItem('access_token')) {
      this.router.navigate(['/login']);
      // this.router.navigate(['/maintenance/error-401']);
      return of(false);
    }

    return this.global.verifyToken().pipe(
      first(),
      switchMap((result: any) => {
        if (!result?.data) {
          this.toaster.error('Token not verified');
          this.router.navigate(['/login']);
          // this.router.navigate(['/maintenance/error-401']);

          return of(false);
        }

        this.global.UserData = result.data;
        localStorage.setItem('role', this.global.UserData.Role);

        if (this.global.UserData.Role !== Roles.Admin) {
          localStorage.setItem('companyId', this.global.UserData.companyId);
          return this.company.getadminusers().pipe(
            map((accessData: any) => {
              if (!accessData) {
                this.toaster.error('Access data not available');
                this.router.navigate(['/not-found']);
                return false;
              }
              this.company.CompanyLogo = accessData.companyData[0].CompanyLogo;
              this.company.setCompanyLogo(accessData.companyData[0]);
              this.company.companyType = accessData.data[0].assignvalues;
              this.company.setCompanyType(this.company.companyType);
              return this.checkRolePermission(route);
            })
          );
        }

        return of(true);
      }),
      catchError((error) => {
        console.error('Error in Guard:', error);
        this.toaster.error('Error validating user access');
        // this.router.navigate(['/error']);
        this.router.navigate(['/maintenance/network-error']);

        return of(false);
      })
    );
  }

  private checkRolePermission(route: ActivatedRouteSnapshot): boolean {
    this.global.assignCompanyIdValues();
    this.global.assignServiceProviderIdValues();
    const userRole = this.global.UserData.Role;
    const requiredPermission = route.data['permission'];

    switch (userRole) {
      case Roles.Admin:
        return true;
      case Roles.Company:
        return this.handleCompanyPermission(requiredPermission);
      case Roles.ServiceProvider:
        return true;
      default:
        this.router.navigate(['/not-found']);
        return false;
    }
  }

  private handleCompanyPermission(permission: string): boolean {
    if (permission == 'company') {
      return true;
    }
    const hasPermission = this.company.hasPermission(permission);
    if (hasPermission) return true;
    this.toaster.error('Access Denied: No Permission');
    // this.router.navigate(['/not-found']);
    this.router.navigate(['/maintenance/error-401']); // or error-403
    return false;
  }

  private getStoredUrls(): string[] {
    const urls = localStorage.getItem('previousUrls');
    return urls ? JSON.parse(urls) : [];
  }

  getPreviousUrl(): string | null {
    const storedUrls = this.getStoredUrls();
    return storedUrls.length > 1 ? storedUrls[storedUrls.length - 2] : null;
  }

  getPreviousOfPreviousUrl(): string | null {
    const storedUrls = this.getStoredUrls();
    return storedUrls.length > 2 ? storedUrls[storedUrls.length - 3] : null;
  }
}
