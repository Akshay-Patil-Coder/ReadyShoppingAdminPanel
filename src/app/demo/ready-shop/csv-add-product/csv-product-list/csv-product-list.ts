import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-csv-product-list',
  standalone: true,
  imports: [CommonModule ],
  templateUrl: './csv-product-list.html',
  styleUrl: './csv-product-list.scss'
})
export class CsvProductList {

  uploadResult: any;

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as any;

    if (state) {
      this.uploadResult = {
        addedProducts: state.addedProducts || [],
        failedProducts: state.failedProducts || [],
        failedVariants: state.failedVariants || []
      };
    }

    console.log("Upload Result:", this.uploadResult);
  }
}
