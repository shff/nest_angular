import { Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HlmButtonImports } from '../../../../libs/ui/ui-button-helm/src';
import { HlmInputImports } from '../../../../libs/ui/ui-input-helm/src';
import { HlmFormFieldImports } from '../../../../libs/ui/ui-form-field-helm/src';
import { StudentsService } from '../../services/students.service';
import { Student } from '../../models';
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
  selector: 'app-students-page',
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
  templateUrl: './students.page.html',
})
export class StudentsPage {
  @ViewChild('studentSheet') studentSheet?: HlmSheet;
  private fb = inject(FormBuilder);
  private studentsSvc = inject(StudentsService);

  students$ = this.studentsSvc.list();

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    instrument: [''],
    skillLevel: [''],
  });

  create() {
    if (this.form.invalid) return;
    const raw = this.form.value;
    const dto = Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [k, v ?? undefined])
    ) as Partial<Student>;
    this.studentsSvc.create(dto).subscribe(() => {
      this.form.reset();
      this.studentSheet?.close();
    });
  }

  delete(id: string) {
    this.studentsSvc.delete(id).subscribe();
  }
}
