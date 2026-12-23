import type { RequestAuth } from "@hyper/auth"
import type { KtpService } from "./services/ktp.service.ts"

export interface AppSession {
  readonly user: {
    readonly id: string
    readonly role?: string | null | undefined
  }
  readonly session: unknown
}

declare module "@hyper/core" {
  interface AppContext {
    readonly auth: RequestAuth<AppSession>
    readonly ktpService: KtpService
  }
}
