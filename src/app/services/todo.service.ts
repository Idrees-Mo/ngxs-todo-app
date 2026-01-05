/**
 * TODO SERVICE - The Data Layer
 *
 * In NgXS architecture:
 * - Services handle data access (API calls, localStorage, etc.)
 * - States call services and manage the resulting data
 * - Components should NOT call services directly
 *
 * Flow:
 * Component → dispatch(Action) → State @Action handler → Service → API/Storage
 *
 * This service now uses JSON-Server for a realistic REST API experience.
 * JSON-Server runs on http://localhost:3000 and provides full CRUD operations.
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { Todo } from '../models/todo.model';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/todos';

  /**
   * Get all todos - Makes GET request to JSON-Server
   */
  getTodos(): Observable<Todo[]> {
    return this.http.get<Todo[]>(this.API_URL);
  }

  /**
   * Create a new todo - Makes POST request to JSON-Server
   */
  createTodo(todo: Todo): Observable<Todo> {
    return this.http.post<Todo>(this.API_URL, todo);
  }

  /**
   * Update an existing todo - Makes PUT request to JSON-Server
   */
  updateTodo(todo: Todo): Observable<Todo> {
    return this.http.put<Todo>(`${this.API_URL}/${todo.id}`, todo);
  }

  /**
   * Delete a single todo - Makes DELETE request to JSON-Server
   */
  deleteTodo(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  /**
   * Bulk delete multiple todos - Makes multiple DELETE requests
   */
  deleteMultipleTodos(ids: string[]): Observable<void> {
    const deleteRequests = ids.map((id) => this.http.delete(`${this.API_URL}/${id}`));
    return forkJoin(deleteRequests).pipe(map(() => void 0));
  }
}
