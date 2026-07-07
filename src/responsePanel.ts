import * as vscode from 'vscode';
import { HttpResponse } from './requestRunner';

let panel: vscode.WebviewPanel | undefined;

export function showResponse(response: HttpResponse, context: vscode.ExtensionContext): void {
    const config = vscode.workspace.getConfiguration('dynatrace.rest.client');
    const separateTab: boolean = config.get('showResponseInDifferentTab', false);

    if (!separateTab && panel) {
        panel.reveal(vscode.ViewColumn.Two);
    } else {
        panel = vscode.window.createWebviewPanel(
            'dynatrace.rest.client.response',
            'REST Response',
            vscode.ViewColumn.Two,
            { enableScripts: true, retainContextWhenHidden: true }
        );
        panel.onDidDispose(() => { panel = undefined; }, null, context.subscriptions);
    }

    panel.title = `${response.status} ${response.statusText} — REST Response`;
    panel.webview.html = buildHtml(response);
}

function buildHtml(response: HttpResponse): string {
    const statusClass = response.status < 300 ? 'success' : response.status < 400 ? 'redirect' : 'error';
    const headersHtml = Object.entries(response.headers)
        .map(([k, v]) => `<tr><td class="hk">${esc(k)}</td><td>${esc(String(v))}</td></tr>`)
        .join('');

    const prettyBody = tryPrettyJson(response.body);

    return /* html */`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
<title>REST Response</title>
<style>
  body { font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground); background: var(--vscode-editor-background); padding: 16px; margin: 0; }
  h2 { margin: 0 0 8px; font-size: 1.1em; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-weight: bold; }
  .success { background: #1e6e2e; color: #fff; }
  .redirect { background: #7a5c00; color: #fff; }
  .error { background: #8b0000; color: #fff; }
  .meta { color: var(--vscode-descriptionForeground); font-size: 0.9em; margin-bottom: 16px; }
  details { margin-bottom: 16px; }
  summary { cursor: pointer; font-weight: bold; padding: 4px 0; }
  table { border-collapse: collapse; width: 100%; font-size: 0.9em; }
  td { padding: 3px 8px; border-bottom: 1px solid var(--vscode-editorGroup-border); vertical-align: top; }
  .hk { color: var(--vscode-symbolIcon-keywordForeground); font-weight: bold; white-space: nowrap; }
  pre { background: var(--vscode-textCodeBlock-background); padding: 12px; border-radius: 4px; overflow: auto; white-space: pre-wrap; word-break: break-all; font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); }
</style>
</head>
<body>
<h2><span class="badge ${statusClass}">${esc(String(response.status))} ${esc(response.statusText)}</span></h2>
<p class="meta">${esc(response.requestUrl)} &nbsp;·&nbsp; ${response.durationMs} ms</p>
<details open>
  <summary>Headers</summary>
  <table>${headersHtml}</table>
</details>
<details open>
  <summary>Body</summary>
  <pre>${esc(prettyBody)}</pre>
</details>
</body>
</html>`;
}

function tryPrettyJson(body: string): string {
    try {
        return JSON.stringify(JSON.parse(body), null, 2);
    } catch {
        return body;
    }
}

function esc(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
