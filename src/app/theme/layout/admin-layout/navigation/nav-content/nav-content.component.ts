import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule, Location, LocationStrategy } from '@angular/common';
import { RouterModule } from '@angular/router';

// project imports
import { MantisConfig } from 'src/app/app-config';
import { environment } from 'src/environments/environment';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { NavCollapseComponent } from './nav-collapse/nav-collapse.component';
import { NavGroupComponent } from './nav-group/nav-group.component';
import { NavItemComponent } from './nav-item/nav-item.component';
import { AuthenticationService } from 'src/app/theme/shared/service';
import { Role } from 'src/app/theme/shared/components/_helpers/role';
import { ScrollbarComponent } from 'src/app/theme/shared/components/scrollbar/scrollbar.component';

// icons
import { IconService } from '@ant-design/icons-angular';
import {
  DashboardOutline, IdcardOutline, DatabaseOutline, LineChartOutline, MessageOutline,
  CalendarOutline, CustomerServiceOutline, UserOutline, ShoppingCartOutline, LayoutOutline,
  CreditCardOutline, GoldOutline, ShareAltOutline, CloudUploadOutline, FormOutline, EditOutline,
  FileProtectOutline, FileImageOutline, FileTextOutline, UploadOutline, InsertRowAboveOutline,
  TableOutline, PieChartOutline, LoginOutline, RocketOutline, PhoneOutline, DollarOutline,
  AuditOutline, QuestionOutline, ChromeOutline, RightOutline, ReadOutline, LockOutline
} from '@ant-design/icons-angular/icons';

import { NavigationService } from '../navigation-service';

@Component({
  selector: 'app-nav-content',
  imports: [
    SharedModule,
    CommonModule,
    RouterModule,
    NavCollapseComponent,
    NavGroupComponent,
    NavItemComponent,
    ScrollbarComponent
  ],
  templateUrl: './nav-content.component.html',
  styleUrls: ['./nav-content.component.scss']
})
export class NavContentComponent implements AfterViewInit, OnInit {

  @ViewChild('navbarContent', { static: false }) navbarContent!: ElementRef;
  @ViewChild('navbarWrapper', { static: false }) navbarWrapper!: ElementRef;

  @Output() NavCollapsedMob = new EventEmitter<void>();
  @Output() SubmenuCollapse = new EventEmitter<void>();

  authenticationService = inject(AuthenticationService);
  private location = inject(Location);
  private locationStrategy = inject(LocationStrategy);
  private iconService = inject(IconService);
  private navigationService = inject(NavigationService);

  NavigationItems: any[] = [];
  navigation: any;
  layout!: string;
  collapseItem: any;

  windowWidth: number;
  prevDisabled = 'disabled';
  nextDisabled = '';
  scrollWidth = 0;
  contentWidth = 0;
  wrapperWidth = 0;

  title = 'Demo application for version numbering';
  currentApplicationVersion = environment.appVersion;
  mantisConfig = MantisConfig;

  constructor() {
    this.windowWidth = window.innerWidth;

    // add all icons
    this.iconService.addIcon(
      DashboardOutline, IdcardOutline, DatabaseOutline, LineChartOutline, MessageOutline,
      CalendarOutline, CustomerServiceOutline, UserOutline, ShoppingCartOutline, LayoutOutline,
      CreditCardOutline, GoldOutline, ShareAltOutline, CloudUploadOutline, FormOutline, EditOutline,
      FileProtectOutline, FileImageOutline, FileTextOutline, UploadOutline, InsertRowAboveOutline,
      TableOutline, PieChartOutline, LoginOutline, RocketOutline, PhoneOutline, DollarOutline,
      AuditOutline, QuestionOutline, ChromeOutline, RightOutline, ReadOutline, LockOutline
    );
  }

  // async ngOnInit() {
  //   this.layout = MantisConfig.layout;

  //   // fetch navigation items asynchronously
  //   this.NavigationItems = await this.navigationService.getNavigationAccess();
  //   console.log(this.NavigationItems,'data')

  //   const currentUser = this.authenticationService.currentUserValue;
  //   const userRoles = currentUser?.user.role ? [currentUser.user.role] : [Role.Admin];

  //   // filter items based on roles
  //   this.navigation = this.filterMenu(this.NavigationItems, userRoles);
  // }

  async ngOnInit() {
  this.layout = MantisConfig.layout;

  // subscribe to live navbar updates
  this.navigationService.navigation$.subscribe(menu => {
    this.NavigationItems = menu;

    const currentUser = this.authenticationService.currentUserValue;
    const userRoles = currentUser?.user.role ? [currentUser.user.role] : [Role.Admin];

    this.navigation = this.filterMenu(this.NavigationItems, userRoles);
  });

  // initial load
  this.NavigationItems = await this.navigationService.getNavigationAccess();
}


  filterMenu(items: any[], userRoles: string[], parentRoles: string[] = [Role.Admin]): any[] {
    return items
      .map(item => {
        const itemRoles = item.role ? item.role : parentRoles;
        if (item.children) {
          item.children = this.filterMenu(item.children, userRoles, itemRoles);
        }
        return item;
      })
      .filter(item => item.role?.some((r: string) => userRoles.includes(r)) || item.children?.length);
  }

  ngAfterViewInit() {
    if (MantisConfig.layout === 'horizontal' && this.navbarContent && this.navbarWrapper) {
      this.contentWidth = this.navbarContent.nativeElement.clientWidth;
      this.wrapperWidth = this.navbarWrapper.nativeElement.clientWidth;
    }
  }

  // Horizontal scroll
  scrollPlus() {
    this.scrollWidth += this.wrapperWidth - 200;
    if (this.scrollWidth > this.contentWidth - this.wrapperWidth) {
      this.scrollWidth = this.contentWidth - this.wrapperWidth + 200;
    }
    this.prevDisabled = '';
    (document.querySelector('#side-nav-horizontal') as HTMLElement).style.marginLeft = '-' + this.scrollWidth + 'px';
  }

  scrollMinus() {
    this.scrollWidth -= this.wrapperWidth;
    if (this.scrollWidth < 0) {
      this.scrollWidth = 0;
    }
    this.nextDisabled = '';
    (document.querySelector('#side-nav-horizontal') as HTMLElement).style.marginLeft = '-' + this.scrollWidth + 'px';
  }

  fireLeave() {
    document.querySelectorAll('.coded-hasmenu').forEach(sec => sec.classList.remove('active', 'coded-trigger'));
  }

  fireOutClick() {
    let current_url = this.location.path();
    const baseHref = this.locationStrategy.getBaseHref();
    if (baseHref) current_url = baseHref + current_url;

    const ele = document.querySelector(`a.nav-link[href='${current_url}']`);
    if (!ele) return;

    const parent = ele.parentElement;
    const up_parent = parent?.parentElement?.parentElement;
    const last_parent = up_parent?.parentElement;

    [parent, up_parent, last_parent].forEach(el => {
      if (el?.classList.contains('coded-hasmenu')) {
        if (MantisConfig.layout === 'vertical') el.classList.add('coded-trigger');
        el.classList.add('active');
      }
    });
  }

  logout() {
    this.authenticationService.logout();
  }

  navMob() {
    if (this.windowWidth < 1025 && document.querySelector('app-navigation.pc-sidebar')?.classList.contains('mob-open')) {
      this.NavCollapsedMob.emit();
    }
  }

  subMenuCollapse(item: any) {
    this.SubmenuCollapse.emit();
    this.collapseItem = item;
  }
}
