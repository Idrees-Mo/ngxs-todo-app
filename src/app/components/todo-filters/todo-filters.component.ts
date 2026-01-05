/**
 * TODO FILTERS COMPONENT - Filter Controls
 *
 * Provides UI controls for filtering todos by various criteria.
 * Demonstrates two-way data binding and event emitters.
 */

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoFilter } from '../../models/filter.model';
import { TodoPriority, TodoCategory } from '../../models/todo.model';

@Component({
  selector: 'app-todo-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-filters.component.html',
  styleUrls: ['./todo-filters.component.css'],
})
export class TodoFiltersComponent {
  @Input() filter: TodoFilter | null = null;
  @Output() filterChange = new EventEmitter<Partial<TodoFilter>>();
  @Output() clearFilter = new EventEmitter<void>();

  // Expose enums to template
  TodoPriority = TodoPriority;
  TodoCategory = TodoCategory;

  tagsInput = '';

  updateFilter(changes: Partial<TodoFilter>) {
    this.filterChange.emit(changes);
  }

  onTagsChange(input: string) {
    this.tagsInput = input;
    const tags = input
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    this.updateFilter({ tags: tags.length > 0 ? tags : undefined });
  }

  clearAll() {
    this.tagsInput = '';
    this.clearFilter.emit();
  }

  hasActiveFilters(): boolean {
    if (!this.filter) return false;
    return !!(
      this.filter.status ||
      this.filter.priority ||
      this.filter.category ||
      this.filter.searchTerm ||
      this.filter.dueDate ||
      (this.filter.tags && this.filter.tags.length > 0)
    );
  }
}
