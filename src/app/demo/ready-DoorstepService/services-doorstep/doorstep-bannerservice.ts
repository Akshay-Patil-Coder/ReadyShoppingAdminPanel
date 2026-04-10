import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoorstepBannerservice {
   private baseUrls = `${environment.apiUrl}/serviceBanners`;
companyId:any;
  constructor(private http:HttpClient,private global:Globalservice) { 
     this.companyId = localStorage.getItem('companyId');

  }

  addserviceBanner(data:any){
    return this.http.post(`${this.baseUrls}/addbanner`,data,this.global.gettoken());

  }
  getBannersByHeadIdAndSubId(HeadCategoryId:string,SubCategoryId:string):Observable<any>{
    return this.http.get(`${this.baseUrls}/getBannersById?HeadServiceId=${HeadCategoryId}&SubServiceId=${SubCategoryId}&companyId=${this.companyId}`)
  }
  getBannersByBannerId(BannerId:string):Observable<any>{
    return this.http.get(`${this.baseUrls}/getBannersById?BannerId=${BannerId}&companyId=${this.companyId}`)
  }
  updateBannerDetail(data:any):Observable<any>{
    return this.http.put(`${this.baseUrls}/updateBannerDetails?companyId=${this.companyId}`,data,this.global.gettoken())
  }
  
  updateBannerServices(operation:string,data:any):Observable<any>{
    return this.http.put(`${this.baseUrls}/updateProductsById?operation=${operation}&companyId=${this.companyId}`,data,this.global.gettoken())
  }
  deleteBanner(_id:any):Observable<any>{
    return this.http.delete(`${this.baseUrls}/deleteBanner?companyId=${this.companyId}&_id=${_id}`,this.global.gettoken())
  }
 
  

}
