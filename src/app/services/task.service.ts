import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/todos';

  constructor(private readonly http: HttpClient) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl).pipe(
      tap(() => console.log('TaskService: request started')),
      map((tasks) => tasks.slice(0, 10)),
      tap((tasks) => console.log(`TaskService: fetched ${tasks.length} tasks`)),
      catchError((error) => {
        console.error('TaskService: failed to load tasks', error);
        return throwError(() => new Error('Failed to load tasks'));
      })
    );
  }
}
