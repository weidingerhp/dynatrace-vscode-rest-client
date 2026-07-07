# Dynatrace REST Client

A REST Client extension for Visual Studio Code. Write HTTP requests in `.http` or `.rest` files and send them directly from the editor.

## Features

- Syntax highlighting for `.http` / `.rest` files
- Send the request under the cursor with `Ctrl+Alt+R` (macOS: `Cmd+Alt+R`)
- Variables: define `@baseUrl = https://...` and reference with `{{baseUrl}}`
- Multiple requests in one file, separated by `###`
- Response viewer in a side panel — status, headers, auto-formatted JSON body
- Configurable timeout, default headers, and redirect behaviour

## Installing without the Marketplace

There are three ways to install this extension: download a pre-built `.vsix` from GitHub (easiest), build it yourself from source, or run it directly in development mode.

### Option 0 — Download from GitHub (no build required)

Every push to the repository triggers a CI build that produces a ready-to-install `.vsix`.

**From a tagged release (stable)**

1. Go to the repository's **Releases** page on GitHub.
2. Download the `.vsix` file attached to the release.

**From any branch build (CI artifact)**

1. Go to **Actions** in the GitHub repository.
2. Click the latest passing **CI** workflow run.
3. Under **Artifacts**, download `dynatrace-rest-client-vsix`.
4. Unzip the downloaded archive — it contains the `.vsix` file.

**Install the downloaded `.vsix`**

Via the VS Code UI:
1. Open the Extensions panel (`Ctrl+Shift+X`)
2. Click the `···` menu at the top-right of the panel
3. Choose **Install from VSIX...**
4. Select the `.vsix` file

Via the command line:
```bash
code --install-extension rest-client-0.1.0.vsix
```

Reload VS Code (`Ctrl+Shift+P` → **Reload Window**) after installing.

---

**To publish a new release**, create and push a version tag:

```bash
git tag v0.1.0
git push origin v0.1.0
```

GitHub Actions will build and attach the `.vsix` to a new Release automatically.

---

### Option 1 — Build and install a `.vsix` locally

There are two ways to install a local extension: package it as a `.vsix` file (recommended), or link the source folder directly for development.

### Option 1 — Package and install a `.vsix` (recommended)

**1. Install dependencies and build**

```bash
npm install
npm run compile
```

**2. Install the VSIX packager**

```bash
npm install -g @vscode/vsce
```

**3. Create the `.vsix` package**

```bash
vsce package
# produces: dynatrace-rest-client-0.1.0.vsix
```

**4a. Install via the VS Code UI**

1. Open the Extensions panel (`Ctrl+Shift+X`)
2. Click the `···` menu at the top-right of the panel
3. Choose **Install from VSIX...**
4. Select the generated `.vsix` file

**4b. Install via the command line**

```bash
code --install-extension dynatrace-rest-client-0.1.0.vsix
```

Restart VS Code (or reload the window with `Ctrl+Shift+P` → **Reload Window**) after installing.

---

### Option 2 — Development install (no packaging, no build step)

Use this when you want to iterate on the extension without re-packaging.

**1. Install dependencies and compile in watch mode**

```bash
npm install
npm run watch          # recompiles on every save
```

**2. Open the project in VS Code and press F5**

This launches an **Extension Development Host** — a second VS Code window with the extension loaded. Changes take effect after recompiling (watch mode handles this automatically).

---

## Usage

1. Create or open a file with a `.http` or `.rest` extension.
2. Write a request:

```http
@baseUrl = https://jsonplaceholder.typicode.com

GET {{baseUrl}}/posts/1
Accept: application/json
```

3. Place the cursor anywhere in the request block and press `Ctrl+Alt+R`.
4. The response opens in a panel to the right.

### Multiple requests in one file

Separate requests with `###`:

```http
### Get post
GET {{baseUrl}}/posts/1

### Create post
POST {{baseUrl}}/posts
Content-Type: application/json

{
  "title": "Hello",
  "userId": 1
}
```

See [sample.http](sample.http) for a complete example.

## Configuration

Settings are under **Dynatrace REST Client** in VS Code preferences (`Ctrl+,`):

| Setting | Default | Description |
|---|---|---|
| `dynatrace.rest.client.defaultHeaders` | `{"User-Agent": "dynatrace-rest-client"}` | Headers added to every request |
| `dynatrace.rest.client.timeoutMs` | `30000` | Request timeout in ms (`0` = no timeout) |
| `dynatrace.rest.client.followRedirects` | `true` | Follow HTTP redirects automatically |
| `dynatrace.rest.client.showResponseInDifferentTab` | `false` | Open each response in its own tab |

## Requirements

- Visual Studio Code 1.90 or later
- Node.js 18 or later (build only — not required at runtime)
