import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-csv-add-product',
  imports: [CommonModule,FormsModule],
  templateUrl: './csv-add-product.html',
  styleUrl: './csv-add-product.scss'
})
export class CSVAddProduct {

  headCategories: any[] = [];
  subCategories: any[] = [];
  brands: any[] = [];

  headCategoryId = '';
  subCategoryId = '';
  brandId = '';

  csvProducts: any[] = [];
  previewProducts: any[] = [];

  images: File[] = [];
  videos: File[] = [];

  /* -------------------- CATEGORY -------------------- */

  onHeadChange() {
    this.subCategories = []; // load from API later
    this.brands = [];
  }

  onSubChange() {
    this.brands = []; // load from API later
  }

  /* -------------------- CSV -------------------- */

  downloadCsvTemplate() {
    const csv = `ProductName,Price,OfferPercentage\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'product_template.csv';
    link.click();
  }

  onCsvUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      this.parseCsv(text);
    };
    reader.readAsText(file);
  }

  parseCsv(csvText: string) {
    const lines = csvText.split('\n').filter(l => l.trim());
    const headers = lines.shift()!.split(',');

    this.csvProducts = lines.map(line => {
      const values = line.split(',');
      const obj: any = {};
      headers.forEach((h, i) => obj[h.trim()] = values[i]?.trim());
      return obj;
    });
  }

  /* -------------------- MEDIA -------------------- */

  onImageUpload(event: any) {
    this.images = Array.from(event.target.files);
  }

  onVideoUpload(event: any) {
    this.videos = Array.from(event.target.files);
  }

  /* -------------------- SUBMIT -------------------- */

  submitCsvData() {
    this.previewProducts = this.csvProducts.map(p => ({
      ...p,
      Images: this.images,
      Videos: this.videos
    }));
  }

}
