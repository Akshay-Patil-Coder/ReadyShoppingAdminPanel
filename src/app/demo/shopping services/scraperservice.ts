import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { io } from 'socket.io-client';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class Scraperservice {

  companyId: any;


  api = environment.apiUrl;
  socket = io(this.api);

  stats$ = new BehaviorSubject<any>({
    saved: 0,
    links: 0,
    variants: 0,
    errors: 0
  });

  status$ = new BehaviorSubject<string>('IDLE');

  logs$ = new BehaviorSubject<any[]>([]);



  constructor(private http: HttpClient, private globalservice: Globalservice) {

    this.companyId = localStorage.getItem('companyId');

    this.socket.on('stats', (data: any) => {
      console.log("SOCKET STATS:", data)
      this.stats$.next(data);
    });

    this.socket.on('status', (data: string) => {
      this.status$.next(data);
    });

    this.socket.on('scraper-log', (log: any) => {

      let logObj;

      if (typeof log === "string") {
        logObj = {
          msg: log,
          type: "info",
          ts: new Date().toLocaleTimeString('en-GB')
        };
      } else {
        logObj = {
          msg: log.msg || JSON.stringify(log),
          type: log.type || "info",
          ts: new Date().toLocaleTimeString('en-GB')
        };
      }

      const currentLogs = this.logs$.value;
      this.logs$.next([...currentLogs, logObj]);

    });

  }

  private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }


  getdropodownlist() {
    const companyId = this.getCompanyId();
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryWithLeafNodes?companyId=${this.companyId}`, this.globalservice.gettoken())
  }

  startScraper(config: any): Observable<any> {
    return this.http.post(`${this.api}/api/v1/scraper/start-scraper`, config, this.globalservice.gettoken());
  }

  stopScraper(): Observable<any> {
    return this.http.get(`${this.api}/api/v1/scraper/stop-scraper`);
  }






}
