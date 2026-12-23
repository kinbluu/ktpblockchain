import { Show, Switch, Match, createSignal } from 'solid-js';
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
    <div class="auth-page">
      <div class="w-full max-w-lg">
        <Card class="shadow-lg sm:py-8 sm:px-2">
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

              <div class="mt-6 flex justify-between gap-2">
                <Show when={!isFirstStep()}>
                  <Button
                    type="button"
                    variant="outline"
                    class="h-11"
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
                  class={isFirstStep() ? 'h-11 w-full' : 'h-11'}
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
                        Kirim data
                      </Show>
                    }
                  >
                    Memproses...
                  </Show>
                </Button>
              </div>
            </form>
          </CardContent>
          <div class="mx-6 border-t pt-5 text-sm text-center text-muted-foreground">
            Sudah punya akun?{' '}
            <a href="/login" class="font-semibold hover:underline underline-offset-4 text-primary">
              Masuk
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
