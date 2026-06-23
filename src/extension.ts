import * as vscode from 'vscode';
import { spawn } from 'child_process';

// Create diagnostics container
let diagnosticCollection: vscode.DiagnosticCollection;

export function activate(context: vscode.ExtensionContext) {
	console.log('Extension hicad-lint started.');

	// Get config from package.json
	const config = vscode.workspace.getConfiguration("hicadLint");
	const tsLibPath = config.get<string>("tsLibPath") || "";

	// Register the command and run on command launch
	const disposable = vscode.commands.registerCommand('hicad-lint-vscode.lintHiCADMacro', () => {

		let doc: vscode.TextDocument | undefined = vscode.window.activeTextEditor?.document;
		if (doc !== undefined) {
			runLinter(doc, tsLibPath);
		} else {
			vscode.window.showInformationMessage('No document');
		}
	});
	context.subscriptions.push(disposable);

	// fill diagnostics container
	diagnosticCollection = vscode.languages.createDiagnosticCollection('hicad');
	context.subscriptions.push(diagnosticCollection);

	vscode.workspace.onDidOpenTextDocument(doc => runLinter(doc, tsLibPath));
}

function runLinter(document: vscode.TextDocument, tsLibPath: string) {
	vscode.window.showInformationMessage(document.languageId);
	if (document.languageId === 'hicad') {
		vscode.window.showInformationMessage('Yes this is a hicad macro');
		const proc = spawn(
			// hicad-lint is expected to be in PATH,
			"hicad-lint",
			[
				"--ts-lib",
				tsLibPath,
				document.fileName,
			],
		);
		console.log("Spawned args:", proc.spawnargs);
		let output = "";

		proc.stdout.on("data", data => {
			output += data.toString();
		});

		proc.stderr.on("data", data => {
			output += data.toString();
		});

		proc.on("close", code => {
			console.log("Exit code:", code);
			console.log("Output:", output);

			const diagnostics: vscode.Diagnostic[] = [];

			const lines = output.split("\n");


			for (const rawLine of lines) {
				const line = rawLine
					.replace(/\x1b\[[0-9;]*m/g, "") // remove ANSI colors
					.trim();                         // remove spaces and \r

				if (!line) {
					continue;
				}

				console.log("PARSED LINE:", JSON.stringify(line));

				const match = line.match(/^(\d+):(\d+):\s*(\w+):\s*(.+)$/);

				if (!match) {
					console.log("NO MATCH:", JSON.stringify(line));
					continue;
				}

				const [, lnum, col, severityStr, message] = match;

				const lineNumber = parseInt(lnum, 10) - 1;
				const columnNumber = parseInt(col, 10) - 1;

				const range = new vscode.Range(
					lineNumber,
					columnNumber,
					lineNumber,
					columnNumber + 1
				);

				const severity =
					severityStr.toLowerCase() === "error"
						? vscode.DiagnosticSeverity.Error
						: vscode.DiagnosticSeverity.Warning;

				const diagnostic = new vscode.Diagnostic(
					range,
					message,
					severity
				);
				diagnostic.source = "hicad-lint";
				diagnostics.push(diagnostic);
			}

			diagnosticCollection.delete(document.uri);
			diagnosticCollection.set(document.uri, diagnostics);

			console.log("Diagnostics count:", diagnostics.length);
			console.log("Diagnostics:", diagnostics);
		});

	}
}

export function deactivate() {
	if (diagnosticCollection) {
		diagnosticCollection.dispose();
	}
}
