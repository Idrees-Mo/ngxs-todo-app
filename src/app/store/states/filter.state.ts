/**
 * FILTER STATE
 *
 * Manages filtering and sorting criteria for the todo list.
 * Demonstrates:
 * - Separate state slices (Single Responsibility Principle)
 * - Composite selectors (combining multiple states)
 * - Complex filtering logic
 */

import { State, Action, StateContext, Selector } from '@ngxs/store';
import { Injectable } from '@angular/core';
import { FilterStateModel, TodoFilter } from '../../models/filter.model';
import * as FilterActions from '../actions/filter.actions';
import { Todo, TodoPriority, TodoStateModel } from '../../models/todo.model';
import { TodoState } from './todo.state';

@State<FilterStateModel>({
  name: 'filter',
  defaults: {
    filter: {
      searchTerm: '',
      category: 'all',
      priority: 'all',
      status: 'all',
      dueDate: 'all',
      tags: [],
    },
    sortBy: 'createdAt',
    sortOrder: 'desc',
  },
})
@Injectable()
export class FilterState {
  /**
   * Get current filter criteria
   */
  @Selector()
  static getFilter(state: FilterStateModel): TodoFilter {
    return state.filter;
  }

  /**
   * Get current sort configuration
   */
  @Selector()
  static getSort(state: FilterStateModel): { sortBy: string; sortOrder: 'asc' | 'desc' } {
    return { sortBy: state.sortBy, sortOrder: state.sortOrder };
  }

  /**
   * COMPOSITE SELECTOR - Combines Multiple State Slices
   *
   * This selector demonstrates a powerful NgXS pattern:
   * - Depends on BOTH FilterState and TodoState
   * - Automatically recomputes when either state changes
   * - Applies all filters and sorting in one place
   * - Memoized for performance
   *
   * Usage in component:
   * this.filteredTodos$ = this.store.select(FilterState.getFilteredTodos);
   *
   * This is better than filtering in the component because:
   * 1. Logic is centralized and testable
   * 2. Memoized - doesn't recompute unless state changes
   * 3. Reusable across multiple components
   */
  @Selector([FilterState, TodoState])
  static getFilteredTodos(filterState: FilterStateModel, todoState: TodoStateModel) {
    const todos = todoState.todos || [];
    const { filter, sortBy, sortOrder } = filterState;

    // Apply all filter criteria
    let filteredTodos = todos.filter((todo: Todo) => {
      // Search term filter - searches in title and description
      if (
        filter.searchTerm &&
        !todo.title.toLowerCase().includes(filter.searchTerm.toLowerCase()) &&
        !todo.description?.toLowerCase().includes(filter.searchTerm.toLowerCase())
      ) {
        return false;
      }

      // Category filter
      if (filter.category !== 'all' && todo.category !== filter.category) {
        return false;
      }

      // Priority filter
      if (filter.priority !== 'all' && todo.priority !== filter.priority) {
        return false;
      }

      // Status filter (completed/pending/active)
      if (filter.status !== 'all') {
        if (filter.status === 'completed' && !todo.completed) return false;
        if ((filter.status === 'pending' || filter.status === 'active') && todo.completed)
          return false;
      }

      // Tags filter - todo must have at least one matching tag
      if (
        filter.tags &&
        filter.tags.length > 0 &&
        !filter.tags.some((tag) => todo.tags.includes(tag))
      ) {
        return false;
      }

      // Due date filter
      if (filter.dueDate !== 'all' && todo.dueDate) {
        const today = new Date();
        const dueDate = new Date(todo.dueDate);

        switch (filter.dueDate) {
          case 'today':
            if (dueDate.toDateString() !== today.toDateString()) return false;
            break;
          case 'week':
            const weekLater = new Date(today);
            weekLater.setDate(today.getDate() + 7);
            if (dueDate < today || dueDate > weekLater) return false;
            break;
          case 'overdue':
            // Overdue = past due date and not completed
            if (dueDate >= today || todo.completed) return false;
            break;
        }
      }

      return true;
    });

    // Apply sorting
    return filteredTodos.sort((a: { [x: string]: any }, b: { [x: string]: any }) => {
      let aValue: any = a[sortBy as keyof Todo];
      let bValue: any = b[sortBy as keyof Todo];

      // Special handling for priority - convert to numeric values for proper sorting
      if (sortBy === 'priority') {
        const priorityOrder = {
          [TodoPriority.URGENT]: 4,
          [TodoPriority.HIGH]: 3,
          [TodoPriority.MEDIUM]: 2,
          [TodoPriority.LOW]: 1,
        };
        aValue = priorityOrder[aValue as TodoPriority];
        bValue = priorityOrder[bValue as TodoPriority];
      }

      // Convert dates to timestamps for comparison
      if (aValue instanceof Date) aValue = aValue.getTime();
      if (bValue instanceof Date) bValue = bValue.getTime();

      // Perform comparison based on sort order
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  /**
   * SetFilter Handler - Update filter criteria
   * Uses spread operator to merge new filter properties with existing ones
   */
  @Action(FilterActions.SetFilter)
  setFilter(ctx: StateContext<FilterStateModel>, action: FilterActions.SetFilter) {
    const state = ctx.getState();
    ctx.patchState({
      filter: { ...state.filter, ...action.payload },
    });
  }

  /**
   * SetSort Handler - Update sort configuration
   */
  @Action(FilterActions.SetSort)
  setSort(ctx: StateContext<FilterStateModel>, action: FilterActions.SetSort) {
    ctx.patchState({
      sortBy: action.payload.sortBy as 'createdAt' | 'dueDate' | 'priority' | 'title',
      sortOrder: action.payload.sortOrder as 'asc' | 'desc',
    });
  }

  /**
   * ClearFilter Handler - Reset all filters to default values
   */
  @Action(FilterActions.ClearFilter)
  clearFilter(ctx: StateContext<FilterStateModel>) {
    ctx.setState({
      filter: {
        searchTerm: '',
        category: 'all',
        priority: 'all',
        status: 'all',
        dueDate: 'all',
        tags: [],
      },
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  }

  /**
   * AddTagFilter Handler - Add a tag to filter by
   * Ensures no duplicate tags
   */
  @Action(FilterActions.AddTagFilter)
  addTagFilter(ctx: StateContext<FilterStateModel>, action: FilterActions.AddTagFilter) {
    const state = ctx.getState();
    const tags = [...(state.filter.tags || [])];

    if (!tags.includes(action.payload)) {
      tags.push(action.payload);
      ctx.patchState({
        filter: { ...state.filter, tags },
      });
    }
  }

  /**
   * RemoveTagFilter Handler - Remove a tag from filter
   */
  @Action(FilterActions.RemoveTagFilter)
  removeTagFilter(ctx: StateContext<FilterStateModel>, action: FilterActions.RemoveTagFilter) {
    const state = ctx.getState();
    const tags = (state.filter.tags || []).filter((tag) => tag !== action.payload);

    ctx.patchState({
      filter: { ...state.filter, tags },
    });
  }
}
