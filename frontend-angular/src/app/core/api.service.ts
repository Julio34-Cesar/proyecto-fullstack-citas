import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  list(resource: string, params: Record<string, string> = {}) {
    let p = new HttpParams();
    Object.keys(params).forEach((k) => {
      if (params[k]) p = p.set(k, params[k]);
    });
    return this.http.get<any[]>(`${this.base}/${resource}`, { params: p });
  }

  create(resource: string, body: any) {
    return this.http.post<any>(`${this.base}/${resource}`, body);
  }

  update(resource: string, id: string, body: any) {
    return this.http.put<any>(`${this.base}/${resource}/${id}`, body);
  }

  remove(resource: string, id: string) {
    return this.http.delete<any>(`${this.base}/${resource}/${id}`);
  }

  setStatus(id: string, status: string) {
    return this.http.patch<any>(`${this.base}/appointments/${id}/status`, { status });
  }

  stats() {
    return this.http.get<any>(`${this.base}/dashboard/stats`);
  }
}