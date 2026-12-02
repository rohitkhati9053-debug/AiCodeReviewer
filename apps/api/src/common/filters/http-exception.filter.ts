import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void { try { const context = host.switchToHttp(); const response = context.getResponse<Response>(); const request = context.getRequest<Request>(); const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR; const detail = exception instanceof HttpException ? exception.getResponse() : null; const message = typeof detail === 'object' && detail && 'message' in detail ? (Array.isArray(detail.message) ? detail.message.join(', ') : String(detail.message)) : exception instanceof Error && status < 500 ? exception.message : 'An unexpected error occurred'; const code = typeof detail === 'object' && detail && 'code' in detail ? String(detail.code) : HttpStatus[status] ?? 'ERROR'; response.status(status).json({ success: false, message, code, requestId: request.headers['x-request-id'] ?? randomUUID() }); } catch { host.switchToHttp().getResponse<Response>().status(500).json({ success: false, message: 'An unexpected error occurred', code: 'INTERNAL_SERVER_ERROR' }); } }
}
