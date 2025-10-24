import { Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HlmButtonImports } from '../../../../libs/ui/ui-button-helm/src';
import { HlmInputImports } from '../../../../libs/ui/ui-input-helm/src';
import { HlmFormFieldImports } from '../../../../libs/ui/ui-form-field-helm/src';
import { TeachersService } from '../../services/teachers.service';
import { Teacher } from '../../models';
import {
  HlmCardImports,
  HlmTableImports,
} from '../../../../libs/ui/ui-utils-helm/src';
import {
  HlmSheetImports,
  HlmSheet,
} from '../../../../libs/ui/ui-sheet-helm/src';
import { BrnSheetContent } from '@spartan-ng/brain/sheet';

@Component({
  standalone: true,
  selector: 'app-teachers-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ...HlmButtonImports,
    ...HlmInputImports,
    ...HlmFormFieldImports,
    ...HlmCardImports,
    ...HlmTableImports,
    ...HlmSheetImports,
    BrnSheetContent,
  ],
  templateUrl: './teachers.page.html',
})
export class TeachersPage {
  @ViewChild('teacherSheet') teacherSheet?: HlmSheet;
  private fb = inject(FormBuilder);
  private teachersSvc = inject(TeachersService);

  teachers$ = this.teachersSvc.list();

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    instrument: [''],
    experience: [0],
  });

  create() {
    if (this.form.invalid) return;
    const raw = this.form.value;
    const dto = Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [k, v ?? undefined])
    ) as Partial<Teacher>;
    this.teachersSvc.create(dto).subscribe(() => {
      this.form.reset();
      this.teacherSheet?.close();
    });
  }

  delete(id: string) {
    this.teachersSvc.delete(id).subscribe();
  }
}
