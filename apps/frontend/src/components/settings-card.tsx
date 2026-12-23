import type { JSX } from '@solidjs/web';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';

export function SettingsCard(props: {
  title: string;
  description: string;
  children?: JSX.Element;
  footer?: JSX.Element;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
        <CardDescription>{props.description}</CardDescription>
      </CardHeader>
      <CardContent>{props.children}</CardContent>
      {props.footer && (
        <>
          <Separator />
          <CardFooter class="flex justify-end gap-2">{props.footer}</CardFooter>
        </>
      )}
    </Card>
  );
}
