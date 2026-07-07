import * as vscode from 'vscode';
import { parseHttpFile, findRequestAtLine } from './httpParser';
import { runRequest } from './requestRunner';
import { showResponse } from './responsePanel';

export function activate(context: vscode.ExtensionContext): void {
    context.subscriptions.push(
        vscode.commands.registerCommand('dynatrace.rest.client.sendRequest', () => sendRequest(context)),
        vscode.commands.registerCommand('dynatrace.rest.client.sendAllRequests', () => sendAllRequests(context)),
    );
}

export function deactivate(): void {
    // nothing to clean up
}

async function sendRequest(context: vscode.ExtensionContext): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    if (!editor || editor.document.languageId !== 'http') {
        vscode.window.showWarningMessage('Open a .http or .rest file to send a request.');
        return;
    }

    const parsed = parseHttpFile(editor.document.getText());
    const cursorLine = editor.selection.active.line;
    const request = findRequestAtLine(parsed, cursorLine);

    if (!request) {
        vscode.window.showWarningMessage('No HTTP request found at or before the cursor position.');
        return;
    }

    await executeAndShow(request, context);
}

async function sendAllRequests(context: vscode.ExtensionContext): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    if (!editor || editor.document.languageId !== 'http') {
        vscode.window.showWarningMessage('Open a .http or .rest file to send requests.');
        return;
    }

    const parsed = parseHttpFile(editor.document.getText());
    if (parsed.requests.length === 0) {
        vscode.window.showWarningMessage('No HTTP requests found in this file.');
        return;
    }

    for (const { request } of parsed.requests) {
        await executeAndShow(request, context);
    }
}

async function executeAndShow(
    request: { method: string; url: string; headers: Record<string, string>; body?: string },
    context: vscode.ExtensionContext
): Promise<void> {
    await vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title: `Dynatrace REST Client: ${request.method} ${request.url}`, cancellable: false },
        async () => {
            try {
                const response = await runRequest(request);
                showResponse(response, context);
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : String(err);
                vscode.window.showErrorMessage(`Request failed: ${message}`);
            }
        }
    );
}
