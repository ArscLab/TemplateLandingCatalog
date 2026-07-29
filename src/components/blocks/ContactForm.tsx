"use client";

import { useActionState } from "react";
import { submitContacto, type FormState } from "@/lib/actions/leads";
import type { FormCopy } from "@/payload-types";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

type ContactFormProps = {
  formCopy: Pick<
    FormCopy,
    | "frmLabelNombre"
    | "frmPhNombre"
    | "frmLabelTelefono"
    | "frmPhTelefono"
    | "frmLabelEmail"
    | "frmPhEmail"
    | "frmLabelMensaje"
    | "frmLabelPrivacidad"
    | "frmBotonContacto"
    | "frmBotonEnviando"
  >;
};

/* FRM-01 — Formulario de contacto (SEC-08). Client leaf: `useActionState`
   conecta con la Server Action `submitContacto`. Estados: idle / enviando
   (botón loading + aria-busy, texto TXT-086) / error (banner TXT-084 con
   role="alert", conserva valores porque el form no se remonta) / errores
   inline por campo (aria-invalid + aria-describedby los provee Field). El
   honeypot `website` va oculto, aria-hidden y fuera del tab order.
   `formCopy` trae el copy VISIBLE (labels/placeholders/botones) desde Payload;
   los mensajes de error server-side (`state.errors`/`state.formError`) los
   arma la Server Action con el fixture de `content/leads` (CDD §4.5, no
   migrado en este paso). */
/** `exactOptionalPropertyTypes`: omite `error` cuando no hay mensaje (no lo pasa como undefined). */
const errorProps = (msg?: string) => (msg ? { error: msg } : {});

const initialState: FormState = { ok: false };

export function ContactForm({ formCopy }: ContactFormProps) {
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
        label={formCopy.frmLabelNombre}
        name="nombre"
        placeholder={formCopy.frmPhNombre}
        autoComplete="name"
        required
        {...errorProps(state.errors?.nombre)}
      />
      <Field
        label={formCopy.frmLabelTelefono}
        name="telefono"
        type="tel"
        placeholder={formCopy.frmPhTelefono}
        autoComplete="tel"
        required
        {...errorProps(state.errors?.telefono)}
      />
      <Field
        label={formCopy.frmLabelEmail}
        name="email"
        type="email"
        placeholder={formCopy.frmPhEmail}
        autoComplete="email"
        {...errorProps(state.errors?.email)}
      />
      <Field
        label={formCopy.frmLabelMensaje}
        name="mensaje"
        type="textarea"
        required
        {...errorProps(state.errors?.mensaje)}
      />
      <Field
        label={formCopy.frmLabelPrivacidad}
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
        {pending ? formCopy.frmBotonEnviando : formCopy.frmBotonContacto}
      </Button>
    </form>
  );
}
