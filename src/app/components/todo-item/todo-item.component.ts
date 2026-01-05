/**
 * TODO ITEM COMPONENT - Individual Todo Display
 *
 * Displays a single todo with all its properties and actions.
 * Demonstrates property binding, event emitters, and conditional rendering.
 */

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Todo, TodoPriority, TodoCategory } from '../../models/todo.model';

@Component({
  selector: 'app-todo-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-item.component.html',
  styleUrls: ['./todo-item.component.css'],
})
export class TodoItemComponent {
  @Input() todo!: Todo;
  @Input() selected = false;

  @Output() toggle = new EventEmitter<string>();
  @Output() delete = new EventEmitter<string>();
  @Output() edit = new EventEmitter<{ id: string; changes: Partial<Todo> }>();
  @Output() select = new EventEmitter<string>();
  @Output() duplicate = new EventEmitter<string>();
  @Output() priorityChange = new EventEmitter<{ id: string; priority: TodoPriority }>();

  // Expose enums to template
  TodoPriority = TodoPriority;
  TodoCategory = TodoCategory;

  editing = false;
  editTitle = '';
  editDescription = '';

  isOverdue(): boolean {
    if (!this.todo.dueDate || this.todo.completed) return false;
    return new Date(this.todo.dueDate) < new Date();
  }

  priorityIcon(priority: TodoPriority): string {
    const icons: Record<TodoPriority, string> = {
      [TodoPriority.HIGH]: '🔴',
      [TodoPriority.MEDIUM]: '🟡',
      [TodoPriority.LOW]: '🟢',
      [TodoPriority.URGENT]: '🔥',
    };
    return icons[priority] || '⚪';
  }

  categoryIcon(category: TodoCategory): string {
    const icons: Record<TodoCategory, string> = {
      [TodoCategory.WORK]: '💼',
      [TodoCategory.PERSONAL]: '👤',
      [TodoCategory.SHOPPING]: '🛒',
      [TodoCategory.HEALTH]: '💪',
      [TodoCategory.OTHER]: '📌',
    };
    return icons[category] || '📌';
  }

  toggleEdit() {
    this.editing = !this.editing;
    if (this.editing) {
      this.editTitle = this.todo.title;
      this.editDescription = this.todo.description || '';
    }
  }

  saveEdit() {
    if (this.editTitle.trim()) {
      this.edit.emit({
        id: this.todo.id,
        changes: {
          title: this.editTitle.trim(),
          description: this.editDescription.trim(),
        },
      });
      this.editing = false;
    }
  }

  cancelEdit() {
    this.editing = false;
    this.editTitle = '';
    this.editDescription = '';
  }
}
