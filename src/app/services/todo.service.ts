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
 * This service simulates an API but uses localStorage for persistence.
 * In a real app, this would make HTTP requests.
 */

import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Todo } from '../models/todo.model';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly STORAGE_KEY = 'ngxs_todo_app';

  /**
   * Get all todos - Simulates API call
   * Returns an Observable to mimic async HTTP requests
   */
  getTodos(): Observable<Todo[]> {
    const todos = this.getFromStorage();
    return of(todos).pipe(delay(500)); // Simulate network delay
  }

  /**
   * Create a new todo
   */
  createTodo(todo: Todo): Observable<Todo> {
    const todos = this.getFromStorage();
    todos.push(todo);
    this.saveToStorage(todos);
    return of(todo).pipe(delay(300));
  }

  /**
   * Update an existing todo
   */
  updateTodo(todo: Todo): Observable<Todo> {
    const todos = this.getFromStorage();
    const index = todos.findIndex((t) => t.id === todo.id);
    if (index !== -1) {
      todos[index] = todo;
      this.saveToStorage(todos);
    }
    return of(todo).pipe(delay(300));
  }

  /**
   * Delete a single todo
   */
  deleteTodo(id: string): Observable<void> {
    const todos = this.getFromStorage();
    const filteredTodos = todos.filter((t) => t.id !== id);
    this.saveToStorage(filteredTodos);
    return of(void 0).pipe(delay(300));
  }

  /**
   * Bulk delete multiple todos
   */
  deleteMultipleTodos(ids: string[]): Observable<void> {
    const todos = this.getFromStorage();
    const filteredTodos = todos.filter((t) => !ids.includes(t.id));
    this.saveToStorage(filteredTodos);
    return of(void 0).pipe(delay(500));
  }

  /**
   * Private helper - Read from localStorage
   */
  private getFromStorage(): Todo[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Private helper - Write to localStorage
   */
  private saveToStorage(todos: Todo[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(todos));
  }
}
