import { TodoFilter } from '../../models/filter.model';

/**
 * FILTER ACTIONS
 *
 * These actions manage the filter state, which is used to filter the todo list.
 * Filter state is kept separate from todo data for better organization.
 */

/**
 * SetFilter - Update filter criteria
 * Uses Partial<TodoFilter> so you can update one or multiple filter properties at once
 * Example: dispatch(new SetFilter({ category: 'work', status: 'pending' }))
 */
export class SetFilter {
  static readonly type = '[Filter] Set';
  constructor(public payload: Partial<TodoFilter>) {}
}

/**
 * SetSort - Update sort configuration
 */
export class SetSort {
  static readonly type = '[Filter] Set Sort';
  constructor(public payload: { sortBy: string; sortOrder: 'asc' | 'desc' }) {}
}

/**
 * ClearFilter - Reset all filters to default values
 */
export class ClearFilter {
  static readonly type = '[Filter] Clear';
}

/**
 * AddTagFilter - Add a tag to the tag filter array
 */
export class AddTagFilter {
  static readonly type = '[Filter] Add Tag';
  constructor(public payload: string) {}
}

/**
 * RemoveTagFilter - Remove a tag from the tag filter array
 */
export class RemoveTagFilter {
  static readonly type = '[Filter] Remove Tag';
  constructor(public payload: string) {}
}
