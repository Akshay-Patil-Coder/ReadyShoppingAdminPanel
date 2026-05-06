import { Component, OnInit } from '@angular/core';
import { Providerprofile } from '../../services-doorstep/providerprofile';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-service-provider-profile',
  imports: [CommonModule, FormsModule],
  templateUrl: './service-provider-profile.html',
  styleUrl: './service-provider-profile.scss'
})
export class ServiceProviderProfile implements OnInit {

  companyId: string = '';
  providerId: string = '';

  providerData: any;
  loading: boolean = true;        // Added this property
  errorMessage: string = '';      // Added this property

  constructor(private service: Providerprofile, public global: Globalservice) { }

  ngOnInit(): void {
    this.companyId = localStorage.getItem('companyId') || '';
    this.providerId = localStorage.getItem('ServiceProviderId') || '';

    if (this.companyId && this.providerId) {
      this.getServiceProviderDatas();
    } else {
      this.loading = false;
      this.errorMessage = 'Company ID or Provider ID not found';
    }
  }

  getServiceProviderDatas() {
    this.loading = true;
    this.errorMessage = '';
    
    this.service.getServiceProviderByData(this.companyId, this.providerId).subscribe({
      next: (res: any) => {
        console.warn('API Response:=================', res);
        this.providerData = res.data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error:', err);
        this.errorMessage = 'Failed to load provider data. Please try again.';
        this.loading = false;
      }
    });
  }

 getImageUrl(imagePath: string): string {
  if (!imagePath) return '';
  return this.global.serviceProviderImage + imagePath;
}

handleImageError(event: any, provider: any) {
  event.target.style.display = 'none';
  provider.ProviderImage = ''; // This will trigger the initials to show
  // Force change detection if needed
}
  hasAddress(): boolean {
    if (!this.providerData || !this.providerData[0]) return false;
    const p = this.providerData[0];
    return !!(p.Street || p.City || p.State || p.Country || p.PostalCode);
  }
}