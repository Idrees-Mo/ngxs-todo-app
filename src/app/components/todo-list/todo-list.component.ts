/**
 * TODO LIST COMPONENT - Main Container
 *
 * This is the main component that orchestrates the entire todo app.
 * It demonstrates NgXS integration with Angular components.
 */

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store, Select } from '@ngxs/store';
import { Observable, tap } from 'rxjs';

import { TodoState } from '../../store/states/todo.state';
import { FilterState } from '../../store/states/filter.state';
import { UndoRedoState, Undo, Redo, ClearHistory } from '../../store/states/undo-redo.state';
import { Todo, TodoPriority, TodoCategory } from '../../models/todo.model';
import { TodoFilter } from '../../models/filter.model';
import * as TodoActions from '../../store/actions/todo.actions';
import * as FilterActions from '../../store/actions/filter.actions';

import { TodoItemComponent } from '../todo-item/todo-item.component';
import { TodoFormComponent } from '../todo-form/todo-form.component';
import { TodoFiltersComponent } from '../todo-filters/todo-filters.component';
import { TodoStatsComponent } from '../todo-stats/todo-stats.component';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TodoItemComponent,
    TodoFormComponent,
    TodoFiltersComponent,
    TodoStatsComponent,
  ],
  templateUrl: './todo-list.component.html',
  styleUrls: ['./todo-list.component.css'],
})
export class TodoListComponent implements OnInit {
  private store = inject(Store);

  // Observables from store
  // @Select(TodoState.getAllTodos) allTodos$!: Observable<Todo[]>; // -- old way ---
  allTodos$ = this.store.select(TodoState.getAllTodos);
  filteredTodos$ = this.store.select(FilterState.getFilteredTodos);
  selectedTodo$ = this.store.select(TodoState.getSelectedTodo);
  loading$ = this.store.select(TodoState.getLoading);
  error$ = this.store.select(TodoState.getError);
  lastUpdated$ = this.store.select(TodoState.getLastUpdated);
  completedCount$ = this.store.select(TodoState.getCompletedCount);
  totalCount$ = this.store.select(TodoState.getTotalCount);
  filter$ = this.store.select(FilterState.getFilter);
  canUndo$ = this.store.select(UndoRedoState.canUndo);
  canRedo$ = this.store.select(UndoRedoState.canRedo);
  historySize$ = this.store.select(UndoRedoState.getHistorySize);

  ngOnInit() {
    // Load todos from JSON-Server
    this.store.dispatch(new TodoActions.LoadTodos());
  }

  onAddTodo(todoData: any) {
    this.store.dispatch(new TodoActions.AddTodo(todoData));
  }

  onToggle(id: string) {
    this.store.dispatch(new TodoActions.ToggleTodo(id));
  }

  onDelete(id: string) {
    if (confirm('Are you sure you want to delete this todo?')) {
      this.store.dispatch(new TodoActions.RemoveTodo(id));
    }
  }

  onEdit(data: { id: string; changes: Partial<Todo> }) {
    this.store.dispatch(new TodoActions.UpdateTodo(data));
  }

  onSelect(id: string) {
    this.store.dispatch(new TodoActions.SelectTodo(id));
  }

  onDuplicate(id: string) {
    this.store.dispatch(new TodoActions.DuplicateTodo(id));
  }

  onPriorityChange(data: { id: string; priority: TodoPriority }) {
    this.store.dispatch(new TodoActions.SetTodoPriority(data));
  }

  onFilterChange(filter: Partial<TodoFilter>) {
    this.store.dispatch(new FilterActions.SetFilter(filter));
  }

  onClearFilter() {
    this.store.dispatch(new FilterActions.ClearFilter());
  }

  removeCompleted() {
    if (confirm('Remove all completed todos?')) {
      this.store.dispatch(new TodoActions.RemoveCompletedTodos());
    }
  }

  undo() {
    this.store.dispatch(new Undo());
  }

  redo() {
    this.store.dispatch(new Redo());
  }

  clearHistory() {
    this.store.dispatch(new ClearHistory());
  }

  resetState() {
    if (confirm('This will delete ALL todos. Are you sure?')) {
      this.store.dispatch(new TodoActions.ResetTodoState());
    }
  }

  loadTodos() {
    this.store.dispatch(new TodoActions.LoadTodos());
  }

  showDevTools(event: Event) {
    event.preventDefault();
    alert('Open Redux DevTools in your browser (F12) to see state changes in real-time!');
  }

  trackByTodoId(index: number, todo: Todo): string {
    return todo.id;
  }
}
