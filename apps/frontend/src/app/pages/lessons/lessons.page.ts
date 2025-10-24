import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HlmButtonImports } from '../../../../libs/ui/ui-button-helm/src';
import { HlmInputImports } from '../../../../libs/ui/ui-input-helm/src';
import { HlmFormFieldImports } from '../../../../libs/ui/ui-form-field-helm/src';
import { LessonsService } from '../../services/lessons.service';
import { TeachersService } from '../../services/teachers.service';
import { StudentsService } from '../../services/students.service';
import { Lesson } from '../../models';
import {
  HlmCardImports,
  HlmTableImports,
} from '../../../../libs/ui/ui-utils-helm/src';

@Component({
  standalone: true,
  selector: 'app-lessons-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ...HlmButtonImports,
    ...HlmInputImports,
    ...HlmFormFieldImports,
    ...HlmCardImports,
    ...HlmTableImports,
  ],
  templateUrl: './lessons.page.html',
})
export class LessonsPage {
  private fb = inject(FormBuilder);
  private lessonsSvc = inject(LessonsService);
  teachers$ = inject(TeachersService).list();
  students$ = inject(StudentsService).list();

  lessons$ = this.lessonsSvc.list();

  form = this.fb.group({
    teacherId: ['', Validators.required],
    studentId: ['', Validators.required],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required],
    subject: [''],
  });

  create() {
    if (this.form.invalid) return;
    const raw = this.form.value as any;
    const dto: Partial<Lesson> = {
      teacherId: raw.teacherId,
      studentId: raw.studentId,
      startTime: raw.startTime,
      endTime: raw.endTime,
      subject: raw.subject ?? undefined,
    };
    this.lessonsSvc.create(dto).subscribe(() => this.form.reset());
  }

  delete(id: string) {
    this.lessonsSvc.delete(id).subscribe();
  }
}
