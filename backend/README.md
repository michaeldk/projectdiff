# Project Diff (backend)

Python backend for the Project Diff desktop app.

Git commands temporarily trust the selected repository paths, including WSL
repositories accessed through Windows. Select only repositories you trust; this
does not change your global Git configuration.

```bash
uv sync
uv run python -m project_diff --dev
```