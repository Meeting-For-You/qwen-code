/**
 * @license
 * Copyright 2025 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */

import { Direction, EditorView, keymap, type Command } from '@codemirror/view';
import {
  EditorSelection,
  type Extension,
  type SelectionRange,
} from '@codemirror/state';

interface WordSegment {
  segment: string;
  index: number;
  isWordLike?: boolean;
}

interface WordSegmenter {
  segment(text: string): Iterable<WordSegment>;
}

type WordSegmenterCtor = new (
  locales?: string | string[],
  options?: { granularity: 'word' },
) => WordSegmenter;

interface LineAtomicRange {
  from: number;
  to: number;
}

const segmenterCache = new Map<string, WordSegmenter>();

function getWordSegmenter(locale?: string): WordSegmenter | null {
  const intl = Intl as unknown as { Segmenter?: WordSegmenterCtor };
  if (typeof intl.Segmenter !== 'function') return null;
  const key = locale || '';
  const cached = segmenterCache.get(key);
  if (cached) return cached;
  try {
    const instance = new intl.Segmenter(locale || undefined, {
      granularity: 'word',
    });
    segmenterCache.set(key, instance);
    return instance;
  } catch {
    return null;
  }
}

function collectLineAtomicRanges(
  view: EditorView,
  lineFrom: number,
  lineTo: number,
): LineAtomicRange[] {
  const ranges: LineAtomicRange[] = [];
  for (const getRanges of view.state.facet(EditorView.atomicRanges)) {
    getRanges(view).between(lineFrom, lineTo, (from, to) => {
      if (to > from) {
        ranges.push({ from, to });
      }
    });
  }
  if (ranges.length <= 1) return ranges;
  ranges.sort((a, b) => a.from - b.from || b.to - a.to);
  const merged: LineAtomicRange[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.from <= last.to) {
      if (range.to > last.to) last.to = range.to;
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

function snapOutsideAtomicRanges(
  pos: number,
  forward: boolean,
  atoms: readonly LineAtomicRange[],
): number {
  let result = pos;
  for (const atom of atoms) {
    if (result > atom.from && result < atom.to) {
      result = forward ? atom.to : atom.from;
    }
  }
  return result;
}

/**
 * Compute the next word boundary position from `head` in the given logical
 * direction using `Intl.Segmenter({ granularity: 'word' })`.
 *
 * Returns `null` when `Intl.Segmenter` is unavailable so callers can fall back
 * to CodeMirror's default `cursorGroup*` / `deleteGroup*` commands.
 */
export function findWordBoundary(
  view: EditorView,
  head: number,
  forward: boolean,
  locale?: string,
): number | null {
  const segmenter = getWordSegmenter(locale);
  if (!segmenter) return null;

  const doc = view.state.doc;
  const line = doc.lineAt(head);
  const offset = head - line.from;

  if (!forward && offset === 0) {
    return head > 0 ? head - 1 : 0;
  }
  if (forward && offset === line.length) {
    return head < doc.length ? head + 1 : doc.length;
  }

  const atoms = collectLineAtomicRanges(view, line.from, line.to);

  // If the cursor directly borders an atomic range (e.g. an inline @file or
  // image chip) in the movement direction, step across it as a single unit.
  if (forward) {
    const adjacent = atoms.find((a) => head >= a.from && head < a.to);
    if (adjacent) return adjacent.to;
  } else {
    const adjacent = atoms.find((a) => head > a.from && head <= a.to);
    if (adjacent) return adjacent.from;
  }

  // Mask atomic ranges with U+FFFC so their underlying placeholder text never
  // merges with adjacent words during segmentation while preserving offsets.
  let text = line.text;
  if (atoms.length > 0) {
    const chars = text.split('');
    for (const atom of atoms) {
      const start = Math.max(0, atom.from - line.from);
      const end = Math.min(text.length, atom.to - line.from);
      for (let i = start; i < end; i += 1) {
        chars[i] = '\uFFFC';
      }
    }
    text = chars.join('');
  }

  let targetOffset: number;
  if (forward) {
    targetOffset = line.length;
    for (const seg of segmenter.segment(text)) {
      const end = seg.index + seg.segment.length;
      if (seg.isWordLike && end > offset) {
        targetOffset = end;
        break;
      }
    }
  } else {
    targetOffset = 0;
    for (const seg of segmenter.segment(text)) {
      if (seg.index >= offset) break;
      if (seg.isWordLike) {
        targetOffset = seg.index;
      }
    }
  }

  let targetPos = line.from + targetOffset;

  // If an atomic range lies between `head` and the next word, treat the atomic
  // range as a word boundary: jump across it if we only skipped whitespace /
  // punctuation to reach it, or stop at its far edge.
  if (atoms.length > 0) {
    if (forward) {
      const crossed = atoms.find((a) => a.from >= head && a.from < targetPos);
      if (crossed) {
        targetPos = crossed.to;
      }
    } else {
      for (let i = atoms.length - 1; i >= 0; i -= 1) {
        const atom = atoms[i]!;
        if (atom.to <= head && atom.to > targetPos) {
          targetPos = atom.from;
          break;
        }
      }
    }
    targetPos = snapOutsideAtomicRanges(targetPos, forward, atoms);
  }

  return targetPos;
}

function isForwardForDirection(
  view: EditorView,
  pos: number,
  moveRight: boolean,
): boolean {
  return view.textDirectionAt(pos) === Direction.RTL ? !moveRight : moveRight;
}

function moveWordSelection(
  view: EditorView,
  moveRight: boolean,
  extend: boolean,
  locale?: string,
): boolean {
  if (view.composing) return false;
  if (!getWordSegmenter(locale)) return false;

  const { state } = view;
  let changed = false;
  const nextRanges = state.selection.ranges.map((range: SelectionRange) => {
    const forward = isForwardForDirection(view, range.head, moveRight);
    if (!extend && !range.empty) {
      changed = true;
      return EditorSelection.cursor(forward ? range.to : range.from);
    }
    const nextPos = findWordBoundary(view, range.head, forward, locale);
    if (nextPos === null || nextPos === range.head) {
      return range;
    }
    changed = true;
    return extend
      ? EditorSelection.range(range.anchor, nextPos)
      : EditorSelection.cursor(nextPos);
  });

  if (!changed) return true;
  view.dispatch({
    selection: EditorSelection.create(nextRanges, state.selection.mainIndex),
    scrollIntoView: true,
    userEvent: 'select',
  });
  return true;
}

function deleteWord(
  view: EditorView,
  forward: boolean,
  locale?: string,
): boolean {
  if (view.composing || view.state.readOnly) return false;
  if (!getWordSegmenter(locale)) return false;

  let changed = false;
  const tr = view.state.changeByRange((range) => {
    if (!range.empty) {
      changed = true;
      return {
        changes: { from: range.from, to: range.to },
        range: EditorSelection.cursor(range.from),
      };
    }
    const target = findWordBoundary(view, range.head, forward, locale);
    if (target === null || target === range.head) {
      return { range };
    }
    const from = Math.min(range.head, target);
    const to = Math.max(range.head, target);
    changed = true;
    return {
      changes: { from, to },
      range: EditorSelection.cursor(from),
    };
  });

  if (!changed) return true;
  view.dispatch(tr, {
    scrollIntoView: true,
    userEvent: forward ? 'delete.forward' : 'delete.backward',
  });
  return true;
}

export function createCjkWordCommands(getLocale?: () => string | undefined): {
  cursorWordLeft: Command;
  cursorWordRight: Command;
  selectWordLeft: Command;
  selectWordRight: Command;
  deleteWordBackward: Command;
  deleteWordForward: Command;
} {
  const locale = () => getLocale?.();
  return {
    cursorWordLeft: (view) => moveWordSelection(view, false, false, locale()),
    cursorWordRight: (view) => moveWordSelection(view, true, false, locale()),
    selectWordLeft: (view) => moveWordSelection(view, false, true, locale()),
    selectWordRight: (view) => moveWordSelection(view, true, true, locale()),
    deleteWordBackward: (view) => deleteWord(view, false, locale()),
    deleteWordForward: (view) => deleteWord(view, true, locale()),
  };
}

/**
 * CodeMirror 6 keymap extension that overrides word-level cursor movement,
 * selection extension, and deletion (`Option+ArrowLeft/Right`,
 * `Shift+Option+ArrowLeft/Right`, `Option+Backspace/Delete` on macOS;
 * `Ctrl+...` on Windows/Linux) using `Intl.Segmenter({ granularity: 'word' })`
 * so CJK text navigates by lexical words instead of jumping across entire
 * punctuation-delimited clauses.
 */
export function cjkWordNavigation(
  getLocale?: () => string | undefined,
): Extension {
  const cmds = createCjkWordCommands(getLocale);
  return keymap.of([
    {
      key: 'Mod-ArrowLeft',
      mac: 'Alt-ArrowLeft',
      run: cmds.cursorWordLeft,
      shift: cmds.selectWordLeft,
      preventDefault: true,
    },
    {
      key: 'Mod-ArrowRight',
      mac: 'Alt-ArrowRight',
      run: cmds.cursorWordRight,
      shift: cmds.selectWordRight,
      preventDefault: true,
    },
    {
      key: 'Mod-Backspace',
      mac: 'Alt-Backspace',
      run: cmds.deleteWordBackward,
      preventDefault: true,
    },
    {
      key: 'Mod-Delete',
      mac: 'Alt-Delete',
      run: cmds.deleteWordForward,
      preventDefault: true,
    },
  ]);
}
