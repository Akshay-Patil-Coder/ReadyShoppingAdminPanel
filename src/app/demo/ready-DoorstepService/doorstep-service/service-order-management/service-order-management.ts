import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DoorstepOrderservice } from '../../services-doorstep/doorstep-orderservice';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Router } from '@angular/router';

@Component({
  selector: 'app-service-order-management',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './service-order-management.html',
  styleUrl: './service-order-management.scss'
})
export class ServiceOrderManagement implements OnInit {

  providerdata: any[] = [];

  constructor(
    private doorstepOrderService: DoorstepOrderservice,
    public global: Globalservice,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.GetAllServiceProvider();
  }

  GetAllServiceProvider() {
    this.doorstepOrderService.getServiceProviderByCompanyId().subscribe({
      next: (res: any) => {
        this.providerdata = res.data || [];
      },
      error: (err) => {
        console.error('Error loading providers:', err);
      }
    });
  }

  // FIX: correct route path to match routing module  
  loadOrder(provider: any) {
    this.router.navigate(['/doorstep-service/order', provider._id]);
  }

  onImgError(event: any) {
    event.target.src = 'assets/images/Defult/image_not_found.png';
  }
}