# hicad-lint-vscode README

## Features

Gets [hicad-lint](https://github.com/petrisch/hicad-lint) diagnostics into vscode.

## Requirements

Needs hicad-lint in PATH.
Tree-sitter is needed too for parsing and file detection.

## Extension Settings

This extension contributes the following settings:

- `hicadLint.tsLibPath`: Set the path to the library

The lib you get from [tree-sitter-hicad](https://github.com/petrisch/tree-sitter-hicad) when doing `tree-sitter build` it should be in the build folder.

## Build

Build the package locally with:

```bash
npm install -g @vscode/vsce
vsce package
```

Then the vsix file can be installed locally in vscode.

I don't think i want to register it in the marketplace.
