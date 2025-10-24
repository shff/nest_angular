import { computed, Directive, input } from '@angular/core';
import { hlm } from './hlm';
import type { ClassValue } from 'clsx';

@Directive({
  selector: 'table[hlmTable]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmTable {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('w-full caption-bottom text-sm', this.userClass())
  );
}

@Directive({
  selector: 'thead[hlmThead]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmThead {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('[&_tr]:border-b', this.userClass())
  );
}

@Directive({
  selector: 'tbody[hlmTbody]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmTbody {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('[&_tr:last-child]:border-0', this.userClass())
  );
}

@Directive({
  selector: 'tr[hlmTr]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmTr {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted', this.userClass())
  );
}

@Directive({
  selector: 'th[hlmTh]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmTh {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('h-10 px-3 text-left align-middle font-medium text-muted-foreground', this.userClass())
  );
}

@Directive({
  selector: 'td[hlmTd]',
  host: {
    '[class]': '_computedClass()'
  }
})
export class HlmTd {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('p-3 align-middle', this.userClass())
  );
}

export const HlmTableImports = [HlmTable, HlmThead, HlmTbody, HlmTr, HlmTh, HlmTd] as const;
