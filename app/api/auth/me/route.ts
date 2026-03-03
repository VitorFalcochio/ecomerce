import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/modules/auth/services/rbac.service";
import { handleHttpError } from "@/shared/errors/http-error-handler";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    return NextResponse.json({ user: auth });
  } catch (error) {
    return handleHttpError(error);
  }
}
