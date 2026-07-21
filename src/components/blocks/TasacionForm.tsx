"use client";

import { useActionState, useState } from "react";
import { Car } from "lucide-react";
import { submitTasacion, type FormState } from "@/lib/actions/leads";
import {
  tasacionTitulo,
  tasacionSubtitulo,
  frmTriggerTasacion,
  frmLabelNombre,
  frmLabelTelefono,
  frmLabelPrivacidad,
  frmLabelMarcaAuto,
  frmLabelModeloAuto,
  frmLabelAnioAuto,
  frmLabelKmAuto,
  frmBotonTasacion,
  frmBotonEnviando,
  frmPhNombre,
  frmPhTelefono,
  frmPhMarcaAuto,
  frmPhModeloAuto,
  frmPhAnioAuto,
  frmPhKmAuto,
} from "@/content/leads";
import { Modal } from "@/components/ui/Modal";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

/* FRM-02 — Formulario de tasación ("Vende tu auto"). Vive en un Modal (CMP-04)
   disparado por el botón de SEC-08; el ancla #tasacion (sr-only en page.tsx)
   precede a la sección para que el nav/footer "Vende tu auto"→/#tasacion
   aterrice acá (ver CLAUDE.md §5). Mismos estados que FRM-01 vía useActionState.
   Los `id` de campo llevan prefijo `tasacion-` para no colisionar con los del
   formulario de contacto que coexiste en la página cuando el modal está abierto. */
/** `exactOptionalPropertyTypes`: omite `error` cuando no hay mensaje (no lo pasa como undefined). */
const errorProps = (msg?: string) => (msg ? { error: msg } : {});

const initialState: FormState = { ok: false };

export function TasacionForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(submitTasacion, initialState);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title={tasacionTitulo}
      description={tasacionSubtitulo}
      trigger={
        <Button variant="secondary" className="w-fit">
          <Car className="h-4 w-4" aria-hidden="true" />
          {frmTriggerTasacion}
        </Button>
      }
    >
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
          id="tasacion-nombre"
          label={frmLabelNombre}
          name="nombre"
          placeholder={frmPhNombre}
          autoComplete="name"
          required
          {...errorProps(state.errors?.nombre)}
        />
        <Field
          id="tasacion-telefono"
          label={frmLabelTelefono}
          name="telefono"
          type="tel"
          placeholder={frmPhTelefono}
          autoComplete="tel"
          required
          {...errorProps(state.errors?.telefono)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="tasacion-marca"
            label={frmLabelMarcaAuto}
            name="marcaAuto"
            placeholder={frmPhMarcaAuto}
            required
            {...errorProps(state.errors?.marcaAuto)}
          />
          <Field
            id="tasacion-modelo"
            label={frmLabelModeloAuto}
            name="modeloAuto"
            placeholder={frmPhModeloAuto}
            required
            {...errorProps(state.errors?.modeloAuto)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="tasacion-anio"
            label={frmLabelAnioAuto}
            name="anioAuto"
            inputMode="numeric"
            placeholder={frmPhAnioAuto}
            required
            {...errorProps(state.errors?.anioAuto)}
          />
          <Field
            id="tasacion-km"
            label={frmLabelKmAuto}
            name="kmAuto"
            inputMode="numeric"
            placeholder={frmPhKmAuto}
            required
            {...errorProps(state.errors?.kmAuto)}
          />
        </div>

        <Field
          id="tasacion-privacidad"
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

        <Button type="submit" loading={pending}>
          {pending ? frmBotonEnviando : frmBotonTasacion}
        </Button>
      </form>
    </Modal>
  );
}
