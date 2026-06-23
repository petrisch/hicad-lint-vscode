import * as vscode from 'vscode';
import { spawn } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
	console.log('Extension hicad-lint started.');

	const disposable = vscode.commands.registerCommand('hicad-lint-vscode.lintHiCADMacro', () => {
	
		
		let doc: vscode.TextDocument | undefined = vscode.window.activeTextEditor?.document;
		if (doc !== undefined){
			runLinter(doc);
		} else{
			vscode.window.showInformationMessage('No document');
		}
	});
	context.subscriptions.push(disposable);

    vscode.workspace.onDidOpenTextDocument(doc => runLinter(doc));
}

function runLinter(document: vscode.TextDocument) {
	vscode.window.showInformationMessage(document.languageId);
    if (document.languageId === 'hicad') {
		vscode.window.showInformationMessage('Yes this is a hicad macro');
		const proc = spawn("python", [
			"--help"
    		],
		);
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
