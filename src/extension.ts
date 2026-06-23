import * as vscode from 'vscode';
import { spawn } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
	console.log('Extension hicad-lint started.');
	
	// Get config from package.json
	const config = vscode.workspace.getConfiguration("hicadLint");
    const tsLibPath = config.get<string>("tsLibPath") || "";

	const disposable = vscode.commands.registerCommand('hicad-lint-vscode.lintHiCADMacro', () => {
	
		let doc: vscode.TextDocument | undefined = vscode.window.activeTextEditor?.document;
		if (doc !== undefined){
			runLinter(doc, tsLibPath);
		} else{
			vscode.window.showInformationMessage('No document');
		}
	});
	context.subscriptions.push(disposable);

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
		});

		vscode.window.showInformationMessage(output);
	}
}

export function deactivate() {}
