// Angular import
import { Component, OnInit, effect, output, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { NavContentComponent } from './nav-content/nav-content.component';
import { ThemeService } from 'src/app/theme/shared/service/customs-theme.service';
import { MantisConfig } from 'src/app/app-config';
import { NavigationService } from './navigation-service';
import { Company } from 'src/app/demo/MasterCompanyServices/company';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Router } from '@angular/router';


@Component({
  selector: 'app-navigation',
  imports: [SharedModule, NavContentComponent, CommonModule],
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.scss']
})
export class NavigationComponent implements OnInit {
  private themeService = inject(ThemeService);
  public NavigationService = inject(NavigationService)
  private companyservice = inject(Company)
  private global = inject(Globalservice)
  private router = inject(Router);


  UserRole: any;
  // public props
  darkMode!: boolean;

  // media 1025 After Use Menu Open
  readonly NavCollapsedMob = output();
  readonly SubmenuCollapse = output();

  navCollapsedMob;
  windowWidth: number;
  themeLayout!: string;
  selectedCompanyName: string = '';
  selectedCompanyId: number | null = null;
  isListHidden = true;
  allcompanies: any[] = [];
  adminUsersList: any[] = [];

  filteredCompanies: any[] = [];
  searchText: string = "";
  functionalities: any;

  navFunctions: any[] = [];
  selectedCompanyData: any = null;

  public allNavItems: any[] = [];
  public filteredNavItems: any[] = [];

  // Constructor
  constructor(private globalService: Globalservice) {
    this.windowWidth = window.innerWidth;
    this.navCollapsedMob = false;
    effect(() => {
      this.isDarkTheme(this.themeService.isDarkMode());
    });

  }

  async ngOnInit() {

    this.UserRole = await this.NavigationService.getUserRole()

    this.darkMode = MantisConfig.isDarkMode;



    this.getcompanies();
  }

  private isDarkTheme(dark: boolean) {
    this.darkMode = dark;
  }
  // public method
  navCollapseMob() {
    if (this.windowWidth < 1025) {
      this.NavCollapsedMob.emit();
    }
  }

  navSubmenuCollapse() {
    document.querySelector('app-navigation.pc-sidebar')?.classList.add('coded-trigger');
  }

  get imageBaseUrl() {
    return this.globalService.imageBaseUrl;
  }
  
  getcompanies() {
    try {
      this.companyservice.getCompanies().subscribe({
        next: (result: any) => {
          this.allcompanies = result?.data ?? [];
          this.filteredCompanies = [...this.allcompanies];

          this.restoreSelectedCompany();
        }
      });

    } catch (error: any) {
      console.log('Failed to load companies', error)
    }
  }

  restoreSelectedCompany() {
    const storedCompanyId = localStorage.getItem('companyId');
    const storedCompanyName = localStorage.getItem('companyName');

    if (storedCompanyId && storedCompanyName) {
      const matchedCompany = this.allcompanies.find(
        (c: any) => c.CompanyId == storedCompanyId || c._id == storedCompanyId
      );

      if (matchedCompany) {
        this.searchText = matchedCompany.CompanyName;
        this.selectedCompanyId = matchedCompany.CompanyId || matchedCompany._id;
        this.isListHidden = true;

        // navbar access restore
        this.getAdminUsersData(this.selectedCompanyId);
      }
    }
  }


  filterCompanies() {
    const typed = this.searchText.toLowerCase();
    this.filteredCompanies = this.allcompanies.filter((c: any) =>
      c.CompanyName.toLowerCase().includes(typed)
    );
    this.isListHidden = false;
  }

  selectCompany(company: any) {
    this.searchText = company.CompanyName;
    this.selectedCompanyId = company.CompanyId ?? company._id ?? company._id;
    this.isListHidden = true;

    if (this.selectedCompanyId !== null && this.selectedCompanyId !== undefined) {
      localStorage.setItem('companyId', this.selectedCompanyId.toString());
      // optional: also store company name
      localStorage.setItem('companyName', (company.CompanyName || '').toString());
    }

    // clear previous
    this.navFunctions = [];
    this.selectedCompanyData = null;

    if (this.selectedCompanyId) {
      this.getAdminUsersData(this.selectedCompanyId);
    }

    if (this.selectedCompanyId) {
      // fetch assignvalues for this company
      this.getAdminUsersData(this.selectedCompanyId);

    }
    window.location.reload()
  }

  clearSelection(event?: Event) {
    if (event) event.stopPropagation();
    this.searchText = "";
    this.selectedCompanyId = null;
    this.filteredCompanies = [...this.allcompanies];
    this.isListHidden = false;

    this.navFunctions = [];
    this.selectedCompanyData = null;

    localStorage.removeItem('companyId');
    localStorage.removeItem('companyName');



    this.NavigationService.setAdminCompanyAccess([]);
    this.router.navigate(['/ready-shop/company-management']);
  }

  toggleList(event: Event) {
    event.stopPropagation();
    this.isListHidden = !this.isListHidden;
  }

  openList() {
    this.isListHidden = false;
  }


  // Fetch admin users response and set navFunctions from assignvalues
  getAdminUsersData(companyId: any) {
    this.companyservice.getadminusersformultiple(companyId).subscribe({
      next: (res: any) => {

        try {
          const dataList = res?.data ?? [];

          const matched = dataList.find((d: any) => d.companyId === companyId || d.companyId === companyId.toString());

          this.navFunctions = matched?.assignvalues ?? [];


          const companyList = res?.companyData ?? [];
          this.selectedCompanyData = companyList.find((c: any) => c._id === companyId) ?? null;

          this.NavigationService.setAdminCompanyAccess(this.navFunctions);
        } catch (err) {
          console.error('Error parsing admin users response', err);
          this.navFunctions = [];
        }
      },
      error: (err) => {
        console.error('Failed to get admin users data', err);
        this.navFunctions = [];
        this.selectedCompanyData = null;
        this.NavigationService.setAdminCompanyAccess([]);
      }
    });
  }

}
