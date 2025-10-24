import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Student } from '../models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class StudentsService {
  private readonly baseUrl = `${API_BASE_URL}/api/students`;

  constructor(private http: HttpClient) {}

  list(): Observable<Student[]> {
    return this.http
      .get<Student[]>(this.baseUrl)
      .pipe(catchError(() => of([])));
  }

  create(dto: Partial<Student>): Observable<Student> {
    return this.http.post<Student>(this.baseUrl, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  reassignStudent(
    studentId: string,
    teacherId: string | null
  ): Observable<void> {
    return of(void 0);
  }
}
