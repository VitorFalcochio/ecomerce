import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/shared/errors/app-error";

export function handleHttpError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { message: "Dados inválidos", issues: error.flatten() },
      { status: 422 }
    );
  }

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        message: error.message,
        details: error.details
      },
      { status: error.statusCode }
    );
  }

  return NextResponse.json({ message: "Erro interno" }, { status: 500 });
}
