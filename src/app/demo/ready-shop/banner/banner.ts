import { Component } from '@angular/core';
import { BrandBanner } from "./brand-banner/brand-banner";
import { OfferBanner } from "./offer-banner/offer-banner";
import { CommonModule, NgIf } from '@angular/common';
import { EditBanner } from './edit-banner/edit-banner';

@Component({
  selector: 'app-banner',
  standalone:true,
  imports: [BrandBanner, OfferBanner,EditBanner, CommonModule],
  templateUrl: './banner.html',
  styleUrl: './banner.scss'
})
export class Banner {
  activeTab: 'add' | 'edit' = 'add';
  bannerType: 'brand' | 'offer' = 'brand';


}
