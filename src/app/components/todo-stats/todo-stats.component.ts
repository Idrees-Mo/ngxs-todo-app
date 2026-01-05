/**
 * TODO STATS COMPONENT - Statistics Display
 *
 * Displays various statistics about todos using NgXS selectors.
 * Demonstrates computed selectors and data visualization.
 */

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Select } from '@ngxs/store';
import { Observable } from 'rxjs';
import { TodoState } from '../../store/states/todo.state';

interface TodoStats {
  total: number;
  completed: number;
  active: number;
  overdue: number;
  highPriority: number;
}

@Component({
  selector: 'app-todo-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './todo-stats.component.html',
  styleUrls: ['./todo-stats.component.css'],
})
export class TodoStatsComponent {
  @Select(TodoState.getTodoStats) stats$!: Observable<TodoStats>;

  getPercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }
}
