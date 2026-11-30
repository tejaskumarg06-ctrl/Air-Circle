import { useEffect, useId, useRef } from 'react';
import { Sparkles, Wind, ShieldCheck, Users } from 'lucide-react';

interface OnboardingDialogProps {
  open: boolean;
  onClose: () => void;
  onStartDemo: () => void;
  onStartLive: () => void;
}

export function OnboardingDialog({
  open,
  onClose,
  onStartDemo,
  onStartLive,
}: OnboardingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-xl rounded-2xl border border-teal-900/15 bg-white p-0 shadow-2xl"
    >
      <div className="bg-gradient-to-r from-[#0D4F56] to-[#3A6B88] px-6 py-6 text-white">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <Wind className="h-3.5 w-3.5" aria-hidden="true" />
          AirCircle – Community Clean-Air Action Planner
        </div>
        <h1 id={titleId} className="mt-3 text-2xl font-bold tracking-tight">
          Don't just check the air. Know what to do about it.
        </h1>
        <p className="mt-1 text-sm text-teal-50">
          Translate trustworthy environmental data into daily household routines and coordinated school & apartment actions.
        </p>
      </div>

      <div className="space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F6F9F9] p-3.5">
            <ShieldCheck className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold text-[#0F292E]">Data Integrity</p>
            <p className="mt-0.5 text-[11px] text-[#526D73]">
              Separates Open-Meteo forecasts from official CPCB station observations.
            </p>
          </div>
          <div className="rounded-xl bg-[#F6F9F9] p-3.5">
            <Sparkles className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold text-[#0F292E]">Daily Planner</p>
            <p className="mt-0.5 text-[11px] text-[#526D73]">
              Deterministic safety rules + Gemini explanations tailored to your schedule.
            </p>
          </div>
          <div className="rounded-xl bg-[#F6F9F9] p-3.5">
            <Users className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold text-[#0F292E]">Community Action</p>
            <p className="mt-0.5 text-[11px] text-[#526D73]">
              Coordinate schools, apartments, carpools, and no-idling campaigns.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <button
            type="button"
            autoFocus
            onClick={() => {
              onStartLive();
              onClose();
            }}
            className="flex-1 rounded-xl bg-[#0D4F56] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F6B73]"
          >
            Start with Live Open-Meteo Data
          </button>
          <button
            type="button"
            onClick={() => {
              onStartDemo();
              onClose();
            }}
            className="flex-1 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-950 hover:bg-amber-100"
          >
            Explore Delhi Demo Scenario
          </button>
        </div>
      </div>
    </dialog>
  );
}
