import axios, { AxiosRequestConfig, AxiosResponse, RawAxiosResponseHeaders } from 'axios';
import * as vscode from 'vscode';
import { HttpRequest } from './httpParser';

export interface HttpResponse {
    status: number;
    statusText: string;
    headers: RawAxiosResponseHeaders;
    body: string;
    durationMs: number;
    requestUrl: string;
}

export async function runRequest(request: HttpRequest): Promise<HttpResponse> {
    const config = vscode.workspace.getConfiguration('dynatrace.rest.client');
    const timeoutMs: number = config.get('timeoutMs', 30000);
    const followRedirects: boolean = config.get('followRedirects', true);
    const defaultHeaders: Record<string, string> = config.get('defaultHeaders', { 'User-Agent': 'dynatrace-rest-client' });

    const axiosConfig: AxiosRequestConfig = {
        method: request.method as AxiosRequestConfig['method'],
        url: request.url,
        headers: { ...defaultHeaders, ...request.headers },
        data: request.body,
        timeout: timeoutMs === 0 ? undefined : timeoutMs,
        maxRedirects: followRedirects ? 10 : 0,
        // Return raw response so we can show non-2xx without throwing
        validateStatus: () => true,
        responseType: 'arraybuffer',
    };

    const start = Date.now();
    const response: AxiosResponse<Buffer> = await axios(axiosConfig);
    const durationMs = Date.now() - start;

    const contentType = (response.headers['content-type'] as string | undefined) ?? '';
    const charset = /charset=([\w-]+)/i.exec(contentType)?.[1] ?? 'utf-8';
    const body = new TextDecoder(charset).decode(response.data);

    return {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        body,
        durationMs,
        requestUrl: request.url,
    };
}
