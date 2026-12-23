# Split Return Check

A regression assertion for side-by-side editors where the source pane should keep its reading position when switching Split → Preview → Split, and the restored preview should follow it.

1. Capture the same logical anchor (such as a section ID or mapped source line) at the top of both panes in the initial Split view. Start away from the document top.
2. Switch to Preview. Its scroll position may differ.
3. Return to Split. After the panes are visible and layout has settled, read both anchors again **before** scrolling either pane. Reading after a scroll event can hide the bug.

Save the observations as three JSON objects in an array, following `aligned.json`, or import `check(trace)` into a test you already have. Source and preview anchors must be comparable strings, not pixel offsets; browsers and native editors can have different line heights.

```sh
node split-return-check.mjs aligned.json  # expected exit 0
node split-return-check.mjs reset.json    # expected exit 1
node --test
```

Exit 2 means missing or malformed observations. The examples are synthetic. This checks collected evidence, not the editor UI itself; it doesn't capture anchors, wait for layout, or prescribe how to sync.

In [Twin Panes #252](https://github.com/edudar-dev/twin-panes/issues/252), the reported reset is from reading before the source is visible. Source inspection at `0b8debe` confirms `setLayout` calls `scrollToSourceLine` before `applyLayoutVisibility`; no macOS runtime test or upstream patch is included.
