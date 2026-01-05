/**
 * TODO FORM COMPONENT - Add/Edit Todo Form
 *
 * Form for creating new todos with all properties.
 * Demonstrates reactive forms, validation, and data emission.
 */

import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoPriority, TodoCategory } from '../../models/todo.model';

@Component({
  selector: 'app-todo-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-form.component.html',
  styleUrls: ['./todo-form.component.css'],
})
export class TodoFormComponent {
  @Output() addTodo = new EventEmitter<any>();

  // Expose enums to template
  TodoPriority = TodoPriority;
  TodoCategory = TodoCategory;

  formData = {
    title: '',
    description: '',
    priority: TodoPriority.MEDIUM,
    category: TodoCategory.PERSONAL,
    dueDate: '',
  };

  tagsInput = '';
  showSuccess = false;
  today = new Date().toISOString().split('T')[0];

  get parsedTags(): string[] {
    return this.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
  }

  onSubmit() {
    if (this.formData.title.trim()) {
      const todoData = {
        title: this.formData.title.trim(),
        description: this.formData.description.trim(),
        priority: this.formData.priority,
        category: this.formData.category,
        dueDate: this.formData.dueDate || undefined,
        tags: this.parsedTags,
      };

      this.addTodo.emit(todoData);

      // Show success message
      this.showSuccess = true;
      setTimeout(() => {
        this.showSuccess = false;
      }, 2000);

      // Reset form
      this.resetForm();
    }
  }

  resetForm() {
    this.formData = {
      title: '',
      description: '',
      priority: TodoPriority.MEDIUM,
      category: TodoCategory.PERSONAL,
      dueDate: '',
    };
    this.tagsInput = '';
  }
}
