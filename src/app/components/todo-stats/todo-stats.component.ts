/**
 * TODO STATS COMPONENT - Statistics Display
 *
 * Displays various statistics about todos using NgXS selectors.
 * Demonstrates computed selectors and data visualization.
 */

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Select, Store } from '@ngxs/store';
import { Observable } from 'rxjs';
import { TodoState } from '../../store/states/todo.state';
import { GetTodoStats } from '../../store/actions/todo.actions';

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
export class TodoStatsComponent implements OnInit {
  store = inject(Store);
  stats$ = this.store.select(TodoState.getTodoStats);

  ngOnInit(): void {
    this.store.dispatch(new GetTodoStats());
  }

  getPercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }
}
