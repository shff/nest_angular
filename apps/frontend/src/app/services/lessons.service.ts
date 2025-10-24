import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Lesson } from '../models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class LessonsService {
  private readonly baseUrl = `${API_BASE_URL}/api/lessons`;
  private readonly mock$ = new BehaviorSubject<Lesson[]>([]);

  constructor(private http: HttpClient) {}

  list(): Observable<Lesson[]> {
    return this.http.get<Lesson[]>(this.baseUrl).pipe(catchError(() => of([])));
  }

  create(dto: Partial<Lesson>): Observable<Lesson> {
    return this.http.post<Lesson>(this.baseUrl, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
