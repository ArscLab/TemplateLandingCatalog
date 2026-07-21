"use client";

import { useActionState } from "react";
import { submitContacto, type FormState } from "@/lib/actions/leads";
import {
  frmLabelNombre,
  frmLabelTelefono,
  frmLabelEmail,
  frmLabelMensaje,
  frmLabelPrivacidad,
  frmBotonContacto,
  frmBotonEnviando,
  frmPhNombre,
  frmPhTelefono,
  frmPhEmail,
} from "@/content/leads";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

/* FRM-01 — Formulario de contacto (SEC-08). Client leaf: `useActionState`
   conecta con la Server Action `submitContacto`. Estados: idle / enviando
   (botón loading + aria-busy, texto TXT-086) / error (banner TXT-084 con
   role="alert", conserva valores porque el form no se remonta) / errores
   inline por campo (aria-invalid + aria-describedby los provee Field). El
   honeypot `website` va oculto, aria-hidden y fuera del tab order. */
/** `exactOptionalPropertyTypes`: omite `error` cuando no hay mensaje (no lo pasa como undefined). */
const errorProps = (msg?: string) => (msg ? { error: msg } : {});

const initialState: FormState = { ok: false };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContacto, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.formError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {state.formError}
        </p>
      ) : null}

      <Field
        label={frmLabelNombre}
        name="nombre"
        placeholder={frmPhNombre}
        autoComplete="name"
        required
        {...errorProps(state.errors?.nombre)}
      />
      <Field
        label={frmLabelTelefono}
        name="telefono"
        type="tel"
        placeholder={frmPhTelefono}
        autoComplete="tel"
        required
        {...errorProps(state.errors?.telefono)}
      />
      <Field
        label={frmLabelEmail}
        name="email"
        type="email"
        placeholder={frmPhEmail}
        autoComplete="email"
        {...errorProps(state.errors?.email)}
      />
      <Field
        label={frmLabelMensaje}
        name="mensaje"
        type="textarea"
        required
        {...errorProps(state.errors?.mensaje)}
      />
      <Field
        label={frmLabelPrivacidad}
        name="privacidad"
        type="checkbox"
        required
        {...errorProps(state.errors?.privacidad)}
      />

      {/* Honeypot anti-bot: invisible, fuera del tab order y no anunciado. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <Button type="submit" loading={pending} className="mt-2">
        {pending ? frmBotonEnviando : frmBotonContacto}
      </Button>
    </form>
  );
}
