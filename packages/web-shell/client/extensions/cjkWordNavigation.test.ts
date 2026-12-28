// @vitest-environment jsdom
/**
 * @license
 * Copyright 2025 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { Decoration, EditorView, WidgetType, keymap } from '@codemirror/view';
import {
  EditorSelection,
  EditorState,
  Prec,
  RangeSet,
  type Extension,
} from '@codemirror/state';
import { defaultKeymap } from '@codemirror/commands';
import { minimalSetup } from 'codemirror';
import { cjkWordNavigation, createCjkWordCommands } from './cjkWordNavigation';

class DummyChipWidget extends WidgetType {
  toDOM() {
    const span = document.createElement('span');
    span.textContent = '[chip]';
    return span;
  }
}

const activeViews: EditorView[] = [];

function createView(
  doc: string,
  anchor: number,
  extraExtensions: Extension[] = [],
  head: number = anchor,
): EditorView {
  const parent = document.createElement('div');
  document.body.appendChild(parent);
  const view = new EditorView({
    state: EditorState.create({
      doc,
      selection: EditorSelection.single(anchor, head),
      extensions: [
        Prec.high(cjkWordNavigation(() => 'zh-CN')),
        minimalSetup,
        keymap.of(defaultKeymap),
        ...extraExtensions,
      ],
    }),
    parent,
  });
  activeViews.push(view);
  return view;
}

afterEach(() => {
  while (activeViews.length > 0) {
    const view = activeViews.pop()!;
    const parent = view.dom.parentElement;
    view.destroy();
    parent?.remove();
  }
});

describe('cjkWordNavigation', () => {
  const cmds = createCjkWordCommands(() => 'zh-CN');

  it('moves right and left across Chinese words instead of jumping to punctuation', () => {
    const text = '今天天气很好，我们去开会吧';
    const view = createView(text, 0);

    const forwardStops: number[] = [];
    while (view.state.selection.main.head < text.length) {
      const before = view.state.selection.main.head;
      expect(cmds.cursorWordRight(view)).toBe(true);
      const after = view.state.selection.main.head;
      expect(after).toBeGreaterThan(before);
      forwardStops.push(after);
    }

    // Must stop at intermediate CJK word boundaries before the comma (index 6)
    // and before the end of the sentence, rather than jumping straight to 6 / 13.
    expect(forwardStops.length).toBeGreaterThan(3);
    expect(forwardStops).toContain(2); // 今天|
    expect(forwardStops).toContain(4); // 天气|
    expect(forwardStops).toContain(6); // 很好|
    expect(forwardStops[forwardStops.length - 1]).toBe(text.length);

    const backwardStops: number[] = [];
    while (view.state.selection.main.head > 0) {
      const before = view.state.selection.main.head;
      expect(cmds.cursorWordLeft(view)).toBe(true);
      const after = view.state.selection.main.head;
      expect(after).toBeLessThan(before);
      backwardStops.push(after);
    }

    expect(backwardStops.length).toBeGreaterThan(3);
    expect(backwardStops).toContain(7); // |我们
    expect(backwardStops).toContain(4); // |很好
    expect(backwardStops).toContain(2); // |天气
    expect(backwardStops[backwardStops.length - 1]).toBe(0);
  });

  it('extends selection with Shift and collapses non-empty selection without Shift', () => {
    const text = '今天天气很好';
    const view = createView(text, 0);

    expect(cmds.selectWordRight(view)).toBe(true);
    expect(view.state.selection.main.anchor).toBe(0);
    expect(view.state.selection.main.head).toBe(2);

    expect(cmds.selectWordRight(view)).toBe(true);
    expect(view.state.selection.main.anchor).toBe(0);
    expect(view.state.selection.main.head).toBe(4);

    // Non-Shift move collapses to the edge of the selection
    expect(cmds.cursorWordLeft(view)).toBe(true);
    expect(view.state.selection.main.empty).toBe(true);
    expect(view.state.selection.main.head).toBe(0);

    // Select backward from the end
    view.dispatch({ selection: { anchor: text.length } });
    expect(cmds.selectWordLeft(view)).toBe(true);
    expect(view.state.selection.main.anchor).toBe(text.length);
    expect(view.state.selection.main.head).toBe(4);
  });

  it('deletes Chinese words with Option+Backspace and Option+Delete', () => {
    const view = createView('今天天气很好', 6);

    expect(cmds.deleteWordBackward(view)).toBe(true);
    expect(view.state.doc.toString()).toBe('今天天气');
    expect(view.state.selection.main.head).toBe(4);

    expect(cmds.deleteWordBackward(view)).toBe(true);
    expect(view.state.doc.toString()).toBe('今天');
    expect(view.state.selection.main.head).toBe(2);

    // Delete forward from start
    view.dispatch({ selection: { anchor: 0 } });
    expect(cmds.deleteWordForward(view)).toBe(true);
    expect(view.state.doc.toString()).toBe('');
    expect(view.state.selection.main.head).toBe(0);
  });

  it('deletes active selection on Option+Backspace / Option+Delete', () => {
    const view = createView('今天天气很好', 2, [], 4);
    expect(cmds.deleteWordBackward(view)).toBe(true);
    expect(view.state.doc.toString()).toBe('今天很好');
    expect(view.state.selection.main.head).toBe(2);
  });

  it('handles mixed Chinese, English identifiers, and slash commands', () => {
    const text = '/help 查看Meeting_2026议程';
    const view = createView(text, 0);

    const stops: number[] = [];
    while (view.state.selection.main.head < text.length) {
      cmds.cursorWordRight(view);
      stops.push(view.state.selection.main.head);
    }
    // "/help" -> 5, "查看" -> 8, "Meeting_2026" -> 20, "议程" -> 22
    expect(stops).toEqual([5, 8, 20, 22]);

    const backStops: number[] = [];
    while (view.state.selection.main.head > 0) {
      cmds.cursorWordLeft(view);
      backStops.push(view.state.selection.main.head);
    }
    expect(backStops).toEqual([20, 8, 6, 1, 0]);
  });

  it('crosses line boundaries cleanly for movement and deletion', () => {
    const view = createView('第一行\n第二行', 4);
    expect(cmds.cursorWordLeft(view)).toBe(true);
    expect(view.state.selection.main.head).toBe(3);

    expect(cmds.cursorWordRight(view)).toBe(true);
    expect(view.state.selection.main.head).toBe(4);

    expect(cmds.deleteWordBackward(view)).toBe(true);
    expect(view.state.doc.toString()).toBe('第一行第二行');
    expect(view.state.selection.main.head).toBe(3);
  });

  it('steps over and deletes atomicRanges (inline tags) as single units', () => {
    const text = '查看[Image #1]内容';
    const atomFrom = 2;
    const atomTo = 12;
    const atomSet = RangeSet.of([
      Decoration.replace({ widget: new DummyChipWidget() }).range(
        atomFrom,
        atomTo,
      ),
    ]);
    const atomicExt: Extension = [
      EditorView.decorations.of(atomSet),
      EditorView.atomicRanges.of(() => atomSet),
    ];

    const view = createView(text, 0, [atomicExt]);

    // 0 -> 2 ("查看|"), 2 -> 12 (skips entire atomic range), 12 -> 14 ("内容|")
    cmds.cursorWordRight(view);
    expect(view.state.selection.main.head).toBe(2);
    cmds.cursorWordRight(view);
    expect(view.state.selection.main.head).toBe(12);
    cmds.cursorWordRight(view);
    expect(view.state.selection.main.head).toBe(14);

    // Move backward: 14 -> 12, 12 -> 2 (never lands inside [2, 12]), 2 -> 0
    cmds.cursorWordLeft(view);
    expect(view.state.selection.main.head).toBe(12);
    cmds.cursorWordLeft(view);
    expect(view.state.selection.main.head).toBe(2);
    cmds.cursorWordLeft(view);
    expect(view.state.selection.main.head).toBe(0);

    // Delete backward from right edge of atomic range removes the whole chip
    view.dispatch({ selection: { anchor: 12 } });
    expect(cmds.deleteWordBackward(view)).toBe(true);
    expect(view.state.doc.toString()).toBe('查看内容');
    expect(view.state.selection.main.head).toBe(2);
  });

  it('skips handling while IME composition is active', () => {
    const view = createView('今天天气', 4);
    Object.defineProperty(view, 'composing', {
      value: true,
      configurable: true,
    });
    expect(cmds.cursorWordLeft(view)).toBe(false);
    expect(cmds.deleteWordBackward(view)).toBe(false);
    expect(view.state.selection.main.head).toBe(4);
  });

  it('overrides minimalSetup/defaultKeymap when word-nav keydown is dispatched', () => {
    const view = createView('今天天气很好，我们去开会吧', 0);
    // In jsdom (non-Mac platform), Mod-ArrowRight / Mod-Backspace map to Ctrl.
    const moveRightEvent = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    view.contentDOM.dispatchEvent(moveRightEvent);
    expect(moveRightEvent.defaultPrevented).toBe(true);
    // Stops after "今天" (2), NOT at the comma (6).
    expect(view.state.selection.main.head).toBe(2);

    const deleteBackEvent = new KeyboardEvent('keydown', {
      key: 'Backspace',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    view.contentDOM.dispatchEvent(deleteBackEvent);
    expect(deleteBackEvent.defaultPrevented).toBe(true);
    expect(view.state.doc.toString()).toBe('天气很好，我们去开会吧');
  });

  it('falls back (returns false) when Intl.Segmenter is unavailable', () => {
    const view = createView('今天天气', 4);
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    try {
      expect(cmds.cursorWordLeft(view)).toBe(false);
      expect(cmds.cursorWordRight(view)).toBe(false);
      expect(cmds.deleteWordBackward(view)).toBe(false);
      expect(cmds.deleteWordForward(view)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
