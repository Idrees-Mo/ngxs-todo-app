/**
 * UNDO/REDO STATE - Advanced NgXS Pattern
 *
 * Demonstrates:
 * - Time-travel debugging capability
 * - State history management
 * - Action interception and replay
 * - Stack-based state management
 *
 * This is a common pattern for implementing undo/redo functionality.
 * It maintains a history of states and allows navigating through them.
 */

import { State, Action, StateContext, Selector, Store } from '@ngxs/store';
import { Injectable, inject } from '@angular/core';
import { TodoStateModel } from '../../models/todo.model';

/**
 * Undo/Redo Action Classes
 */
export class Undo {
  static readonly type = '[History] Undo';
}

export class Redo {
  static readonly type = '[History] Redo';
}

export class ClearHistory {
  static readonly type = '[History] Clear';
}

export class SaveSnapshot {
  static readonly type = '[History] Save Snapshot';
  constructor(public payload: { stateName: string; snapshot: any }) {}
}

/**
 * State Model for History Management
 */
export interface UndoRedoStateModel {
  // Stack of past states
  past: Array<{ stateName: string; snapshot: any; timestamp: Date }>;

  // Stack of future states (for redo)
  future: Array<{ stateName: string; snapshot: any; timestamp: Date }>;

  // Current state pointer
  present: { stateName: string; snapshot: any; timestamp: Date } | null;

  // Configuration
  maxHistorySize: number;
}

/**
 * Undo/Redo State Class
 *
 * This demonstrates:
 * - Stack-based state management
 * - State history tracking
 * - Time-travel debugging pattern
 */
@State<UndoRedoStateModel>({
  name: 'history',
  defaults: {
    past: [],
    future: [],
    present: null,
    maxHistorySize: 50, // Keep last 50 states
  },
})
@Injectable()
export class UndoRedoState {
  private store = inject(Store);

  /**
   * Check if undo is available
   */
  @Selector()
  static canUndo(state: UndoRedoStateModel): boolean {
    return state.past.length > 0;
  }

  /**
   * Check if redo is available
   */
  @Selector()
  static canRedo(state: UndoRedoStateModel): boolean {
    return state.future.length > 0;
  }

  /**
   * Get history size
   */
  @Selector()
  static getHistorySize(state: UndoRedoStateModel): number {
    return state.past.length;
  }

  /**
   * Get current state info
   */
  @Selector()
  static getCurrentInfo(state: UndoRedoStateModel) {
    return state.present;
  }

  /**
   * SaveSnapshot Handler - Save current state to history
   *
   * This is called after each todo modification to enable undo/redo
   */
  @Action(SaveSnapshot)
  saveSnapshot(ctx: StateContext<UndoRedoStateModel>, action: SaveSnapshot) {
    const state = ctx.getState();
    const newSnapshot = {
      stateName: action.payload.stateName,
      snapshot: action.payload.snapshot,
      timestamp: new Date(),
    };

    // If we have a present state, push it to past
    const newPast = state.present ? [...state.past, state.present] : state.past;

    // Limit history size
    const limitedPast =
      newPast.length > state.maxHistorySize
        ? newPast.slice(newPast.length - state.maxHistorySize)
        : newPast;

    ctx.patchState({
      past: limitedPast,
      present: newSnapshot,
      future: [], // Clear future when new action is taken
    });
  }

  /**
   * Undo Handler - Go back to previous state
   *
   * Demonstrates state time-travel
   */
  @Action(Undo)
  undo(ctx: StateContext<UndoRedoStateModel>) {
    const state = ctx.getState();

    if (state.past.length === 0) {
      return; // Nothing to undo
    }

    // Get the last state from past
    const previous = state.past[state.past.length - 1];
    const newPast = state.past.slice(0, state.past.length - 1);

    // Move current to future
    const newFuture = state.present ? [state.present, ...state.future] : state.future;

    // Restore the previous state
    this.store.reset({
      ...this.store.snapshot(),
      [previous.stateName]: previous.snapshot,
    });

    ctx.patchState({
      past: newPast,
      present: previous,
      future: newFuture,
    });
  }

  /**
   * Redo Handler - Go forward to next state
   */
  @Action(Redo)
  redo(ctx: StateContext<UndoRedoStateModel>) {
    const state = ctx.getState();

    if (state.future.length === 0) {
      return; // Nothing to redo
    }

    // Get the next state from future
    const next = state.future[0];
    const newFuture = state.future.slice(1);

    // Move current to past
    const newPast = state.present ? [...state.past, state.present] : state.past;

    // Restore the next state
    this.store.reset({
      ...this.store.snapshot(),
      [next.stateName]: next.snapshot,
    });

    ctx.patchState({
      past: newPast,
      present: next,
      future: newFuture,
    });
  }

  /**
   * ClearHistory Handler - Clear all history
   */
  @Action(ClearHistory)
  clearHistory(ctx: StateContext<UndoRedoStateModel>) {
    ctx.patchState({
      past: [],
      future: [],
      present: null,
    });
  }
}
