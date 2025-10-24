import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HlmButtonImports } from '../../../../libs/ui/ui-button-helm/src';
import { HlmInputImports } from '../../../../libs/ui/ui-input-helm/src';
import { HlmFormFieldImports } from '../../../../libs/ui/ui-form-field-helm/src';
import { StudentsService } from '../../services/students.service';
import { TeachersService } from '../../services/teachers.service';
import { HlmCardImports } from '../../../../libs/ui/ui-utils-helm/src';
import { Student, Teacher } from '../../models';

@Component({
  standalone: true,
  selector: 'app-assignments-page',
  imports: [
    CommonModule,
    ...HlmButtonImports,
    ...HlmInputImports,
    ...HlmFormFieldImports,
    ...HlmCardImports,
  ],
  templateUrl: './assignments.page.html',
})
export class AssignmentsPage {
  private studentsSvc = inject(StudentsService);
  private teachersSvc = inject(TeachersService);

  teachers$ = this.teachersSvc.list();
  students$ = this.studentsSvc.list();

  selectedTeacherId = signal<string | null>(null);

  setTeacher(id: string) {
    this.selectedTeacherId.set(id || null);
  }

  isAssigned(student: Student): boolean {
    return student.teacherId === this.selectedTeacherId();
  }

  toggle(student: Student) {
    const tid = this.selectedTeacherId();
    const newTeacherId = this.isAssigned(student) ? null : tid ?? null;
    this.studentsSvc.reassignStudent(student.id, newTeacherId).subscribe();
  }
}
