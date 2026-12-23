import { Show, Switch, Match, createMemo, createSignal } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { StepsIndicator } from './steps-indicator';
import { ChevronLeft, ChevronRight } from 'lucide';
import { Icon } from '@/lib/icon';
import { Button } from '@/components/ui/button';
import { AccountInfoFields } from './steps/AccountInfo';
import { PersonalInfoFields } from './steps/PersonalInfo';
import { AgreementInfoFields } from './steps/AgreementInfo';
import { toast } from '@/lib/toast';
import type { AllFormSchema } from '../types/auth-schema';
import { createForm } from '@/components/form/form';
import { isCompleteFormData, registerUser, stepSchemas, steps } from './multi-form';

export function RegisterForm() {
  const navigate = useNavigate();
  const form = createForm({});
  const [currentStep, setCurrentStep] = createSignal(0);
  const [isSubmitting, setIsSubmitting] = createSignal(false);

  const isFirstStep = () => currentStep() === 0;
  const isLastStep = () => currentStep() === steps.length - 1;
  const currentSchema = () => stepSchemas[currentStep()]!;
  const canSubmit = createMemo(() => currentSchema().safeParse(form.values()).success);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (isSubmitting()) return;
    if (!form.validate(currentSchema())) return;

    if (isLastStep()) {
      if (!isCompleteFormData(form.values() as Partial<AllFormSchema>)) {
        toast.error('Mohon lengkapi semua field yang diperlukan');
        return;
      }
      setIsSubmitting(true);
      try {
        await registerUser(form.values() as unknown as AllFormSchema);
        toast.success('Berhasil membuat akun! Silakan login');
        navigate('/login');
      } catch (error) {
        toast.error((error as Error).message || 'Gagal membuat akun. Silakan coba lagi.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setCurrentStep(currentStep() + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep()) setCurrentStep(currentStep() - 1);
  };

  return (
    <div class="min-h-screen flex items-center justify-center bg-background p-4">
      <div class="w-full max-w-lg">
        <Card class="rounded-3xl shadow-xl">
          <CardHeader>
            <StepsIndicator currentStep={currentStep()} steps={steps} />
          </CardHeader>
          <CardContent>
            <form id="registerForm" onSubmit={handleSubmit}>
              <Switch>
                <Match when={currentStep() === 0}>
                  <AccountInfoFields form={form} />
                </Match>
                <Match when={currentStep() === 1}>
                  <PersonalInfoFields form={form} />
                </Match>
                <Match when={currentStep() === 2}>
                  <AgreementInfoFields form={form} />
                </Match>
              </Switch>

              <div
                class={`flex mt-5 pt-4 gap-2 ${isFirstStep() ? 'justify-end' : 'justify-between'}`}
              >
                <Show when={!isFirstStep()}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={isSubmitting()}
                  >
                    <Icon icon={ChevronLeft} class="w-4 h-4 mr-1" />
                    Kembali
                  </Button>
                </Show>

                <Button
                  type="submit"
                  disabled={isSubmitting()}
                  variant={canSubmit() ? 'default' : 'destructive'}
                >
                  <Show
                    when={isSubmitting()}
                    fallback={
                      <Show
                        when={isLastStep()}
                        fallback={
                          <>
                            <span>Lanjut</span>
                            <Icon icon={ChevronRight} class="w-4 h-4 ml-1" />
                          </>
                        }
                      >
                        Submit data
                      </Show>
                    }
                  >
                    Memproses...
                  </Show>
                </Button>
              </div>
            </form>
          </CardContent>
          <div class="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
            <span class="bg-background text-muted-foreground relative z-10 px-2">Atau</span>
          </div>
          <div class="text-sm text-center pb-4">
            Sudah punya akun?{' '}
            <a
              href="/login"
              class="underline underline-offset-4 text-primary hover:text-primary/80 transition-colors"
            >
              Login disini
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
