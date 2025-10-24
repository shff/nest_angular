import { computed, Directive, input } from '@angular/core';
import { hlm } from './hlm';
import type { ClassValue } from 'clsx';

@Directive({
  selector: 'div[hlmCardContent], section[hlmCardContent], article[hlmCardContent]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmCardContent {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() => hlm('p-4', this.userClass()));
}
