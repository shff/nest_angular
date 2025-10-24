import { computed, Directive, input } from '@angular/core';
import { hlm } from './hlm';
import type { ClassValue } from 'clsx';

@Directive({
  selector: 'div[hlmCardHeader], header[hlmCardHeader]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmCardHeader {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('flex items-center justify-between p-4 border-b', this.userClass())
  );
}
