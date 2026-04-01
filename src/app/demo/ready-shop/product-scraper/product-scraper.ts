import { Component, OnInit } from '@angular/core';
import { Scraperservice } from '../../shopping services/scraperservice';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-scraper',
  imports: [CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './product-scraper.html',
  styleUrl: './product-scraper.scss'
})
export class ProductScraper implements OnInit {

  headCategoryList: any[] = [];
  subCategorylist: any[] = [];
  Scraperform!: FormGroup;
  stats: any;
  logs: any[] = [];

  constructor(private scraperservice: Scraperservice, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.Scraperform = this.fb.group({
      HeadCategoryId: [''],
      SubCategoryId: [''],
      keyword: [''],
      Pages: ['']
    })
    this.loadfunctionheadcat()

    this.Scraperform.get('SubCategoryId')?.valueChanges.subscribe(value => {

      const keywordcontrol = this.Scraperform.get('keyword')

      if (value) {
        const selectedSub = this.subCategorylist.find(x => x._id === value);

        keywordcontrol?.setValue(selectedSub?.categoryName || '');

        // keywordcontrol?.enable();

      }
      else {
        keywordcontrol?.reset();
      }
    })

    this.scraperservice.stats$.subscribe(res => {
      this.stats = res;
    });


    this.scraperservice.logs$.subscribe(res => {
      this.logs = res;
    });

  }





  loadfunctionheadcat() {
    try {
      this.scraperservice.getdropodownlist().subscribe({
        next: (res: any) => {
          this.headCategoryList = res?.data || res;

        },
        error: (error) => {
          console.log('loadfFunctionSubCatError:', error)

        }
      })

    } catch (error: any) {
      console.log('loadfFunctionSubCatError:', error.message)

    }
  }


  onHeadCategoryChange(event: any) {
    try {
      const selectedId = event.target.value;

      if (!selectedId) {
        this.subCategorylist = [];
        return;
      }

      const selectedCategory = this.headCategoryList.find(x => x._id === selectedId);
      this.subCategorylist = selectedCategory?.leafCategories || [];

    } catch (error: any) {
      this.subCategorylist = [];
    }
  }


  onStart() {
    try {
      if (this.Scraperform.invalid) {
        this.Scraperform.markAllAsTouched();
        return;
      }

      const formValue = this.Scraperform.value;

      const payload = {
        pages: formValue.Pages || 1,
        keyword: formValue.keyword || 'products',
        companyId: this.scraperservice.companyId,
        HeadCategoryId: formValue.HeadCategoryId,
        SubCategoryId: formValue.SubCategoryId
      };


      console.log("PAYLOAD:", payload);

      this.scraperservice.startScraper(payload).subscribe({
        next: (res: any) => {
          console.log("START RESPONSE:", res);
        },
        error: (err) => {
          console.log("ERROR:", err);
        }
      });

    } catch (error: any) {
      console.log("ERROR:", error);

    }
  }

  onStop() {
    this.scraperservice.stopScraper().subscribe({
      next: (res: any) => {
        console.log("STOPPED:", res);
      }
    });
  }

}
