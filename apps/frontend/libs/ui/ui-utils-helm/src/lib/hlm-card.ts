import { computed, Directive, input } from '@angular/core';
import { hlm } from './hlm';
import type { ClassValue } from 'clsx';

@Directive({
  selector: 'div[hlmCard], section[hlmCard], article[hlmCard]'
  ,host: {
    '[class]': '_computedClass()'
  }
})
export class HlmCard {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('rounded-lg border bg-card text-card-foreground shadow-sm', this.userClass())
  );
}
