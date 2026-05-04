import { t } from "elysia";

export namespace authModel {

  export const guestResponseSchema = t.Object({
    username: t.String(),
    userId: t.String(),
    isAdmin: t.Boolean(),
    isGuest: t.Boolean()
  })
  
  export type guestResponseSchema = typeof guestResponseSchema.static;

  export const MeResponseSchema = t.Object({
    username: t.String(),
    userId: t.String(),
    isAdmin: t.Boolean(),
    isGuest: t.Boolean(),
  })

  export type MeResponseSchema = typeof MeResponseSchema.static;

  export const MeFailedResponseSchema = t.Object({
    message: t.Literal('Not authenticated')
  })

  export type MeFailedResponseSchema = typeof MeFailedResponseSchema.static;

  export const RegisterBodySchema = t.Object({
    username: t.String({ minLength: 3 }),
    email: t.String({ format: "email" }),
    password: t.String({ minLength: 6 }),
  });

  export type RegisterBodySchema = typeof RegisterBodySchema.static;

  export const RegisterBodySchemaResponse = t.Object({
    username: t.String(),
    userId: t.String(),
    isAdmin: t.Boolean(),
    isGuest: t.Boolean(),
    message: t.Literal('Registration Successful'),
  })

  export type RegisterBodySchemaResponse = typeof RegisterBodySchemaResponse.static;

  export const RegisterBodySchemaFailedResponse = t.Object({
    message: t.Literal('Username already taken')
  })

  export type RegisterBodySchemaFailedResponse = typeof RegisterBodySchemaFailedResponse.static;

  export const LoginBodySchema = t.Object({
    email: t.String({ format: "email" }),
    password: t.String(),
  });

  export type LoginBodySchema = typeof LoginBodySchema.static;

  export const LoginBodyResponseSchema = t.Object({
    username: t.String(),
    userId: t.String(),
    isAdmin: t.Boolean(),
    isGuest: t.Boolean(),
    message: t.Literal('Logged in successfully'),
  })

  export type LoginBodyResponseSchema = typeof LoginBodyResponseSchema.static;

  export const LoginBodyFailedResponseSchema = t.Object({
    message: t.Literal('Invalid Credentials')
  })

  export type LoginBodyFailedResponseSchema = typeof LoginBodyFailedResponseSchema.static;

}
