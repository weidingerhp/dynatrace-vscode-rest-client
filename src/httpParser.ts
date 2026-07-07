export interface HttpRequest {
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: string;
}

export interface ParsedFile {
    requests: Array<{ request: HttpRequest; startLine: number }>;
    variables: Record<string, string>;
}

const REQUEST_SEPARATOR = /^###/;
const REQUEST_LINE = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE)\s+(\S+)(?:\s+HTTP\/\d\.\d)?\s*$/i;
const HEADER_LINE = /^([\w-]+)\s*:\s*(.+)$/;
const VARIABLE_DEF = /^@([\w]+)\s*=\s*(.+)$/;
const COMMENT_LINE = /^\s*#/;

export function parseHttpFile(text: string): ParsedFile {
    const lines = text.split(/\r?\n/);
    const variables: Record<string, string> = {};
    const requests: ParsedFile['requests'] = [];

    let currentRequest: HttpRequest | null = null;
    let currentStartLine = 0;
    let inBody = false;
    let bodyLines: string[] = [];

    const flushRequest = () => {
        if (currentRequest) {
            if (bodyLines.length > 0) {
                currentRequest.body = bodyLines.join('\n').trimEnd();
            }
            requests.push({ request: currentRequest, startLine: currentStartLine });
            currentRequest = null;
            inBody = false;
            bodyLines = [];
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (REQUEST_SEPARATOR.test(line)) {
            flushRequest();
            continue;
        }

        if (COMMENT_LINE.test(line)) {
            continue;
        }

        const varMatch = VARIABLE_DEF.exec(line);
        if (varMatch) {
            variables[varMatch[1]] = interpolate(varMatch[2].trim(), variables);
            continue;
        }

        const reqMatch = REQUEST_LINE.exec(line.trim());
        if (reqMatch) {
            flushRequest();
            currentStartLine = i;
            currentRequest = {
                method: reqMatch[1].toUpperCase(),
                url: interpolate(reqMatch[2], variables),
                headers: {},
            };
            inBody = false;
            bodyLines = [];
            continue;
        }

        if (!currentRequest) {
            continue;
        }

        if (!inBody) {
            const headerMatch = HEADER_LINE.exec(line);
            if (headerMatch) {
                currentRequest.headers[headerMatch[1]] = interpolate(headerMatch[2].trim(), variables);
                continue;
            }

            if (line.trim() === '') {
                inBody = true;
                continue;
            }
        } else {
            bodyLines.push(line);
        }
    }

    flushRequest();

    return { requests, variables };
}

function interpolate(value: string, variables: Record<string, string>): string {
    return value.replace(/\{\{([\w]+)\}\}/g, (_, name) => variables[name] ?? `{{${name}}}`);
}

export function findRequestAtLine(parsed: ParsedFile, line: number): HttpRequest | undefined {
    let best: { request: HttpRequest; startLine: number } | undefined;
    for (const entry of parsed.requests) {
        if (entry.startLine <= line) {
            best = entry;
        }
    }
    return best?.request;
}
