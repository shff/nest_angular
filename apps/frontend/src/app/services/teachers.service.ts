import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Teacher } from '../models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class TeachersService {
  private readonly baseUrl = `${API_BASE_URL}/api/teachers`;

  constructor(private http: HttpClient) {}

  list(): Observable<Teacher[]> {
    return this.http
      .get<Teacher[]>(this.baseUrl)
      .pipe(catchError(() => of([])));
  }

  create(dto: Partial<Teacher>): Observable<Teacher> {
    return this.http.post<Teacher>(this.baseUrl, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
