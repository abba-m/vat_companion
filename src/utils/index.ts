import { Schema, ZodError } from "zod";
import { Request, Response, NextFunction } from "express";
import { flow } from "lodash";

export function normalizePort(val: any) {
  const port = parseInt(val, 10);

  if (isNaN(port)) {
    // named pipe
    return val;
  }

  if (port >= 0) {
    // port number
    return port;
  }

  return false;
}

export class ErrorResponse {
  public readonly message: string;
  public readonly details: any;
  public readonly timestamp: Date;
  public status: number = 400;

  constructor(message: string, details: any = null) {
    this.status = 400;
    this.message = message;
    this.details = details;
    this.timestamp = new Date();
  }

  setStatus(status: number) {
    this.status = status;
    return this;
  }

  toJSON() {
    return {
      statusCode: this.status,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp.toISOString(),
    };
  }
}

export class SuccessResponse<T = any> {
  public readonly data: T;
  public readonly timestamp: Date;
  public readonly success: boolean = true;

  constructor(data: T) {
    this.data = data;
    this.timestamp = new Date();
  }

  toJSON() {
    return {
      success: this.success,
      data: this.data,
      timestamp: this.timestamp.toISOString(),
    };
  }
}

export const sendValidationError = (e: any): ErrorResponse => {
  return new ErrorResponse(
    "Validation Error",
    e instanceof ZodError ? e.format() : [e.message]
  );
};

export const validateRequest =
  (schema: Schema) => (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body); // You can also validate req.query or req.params
      next();
    } catch (e: any) {
      const errorResponse = sendValidationError(e);
      return res.status(400).json(errorResponse.toJSON());
    }
  };
