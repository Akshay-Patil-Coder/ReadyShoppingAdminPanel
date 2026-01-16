import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Userlistservice {
 
  private baseUrl = `${environment.apiUrl}/user`;
  constructor(private http: HttpClient) {}

  getUserDetailByData(body: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/getUserDetailByData`, body);
  }
}
