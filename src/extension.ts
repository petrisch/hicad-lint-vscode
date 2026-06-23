import * as vscode from 'vscode';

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
	}
}

export function deactivate() {}
