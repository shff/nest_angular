import { IsOptional, Length } from 'class-validator';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Lesson } from './lesson.entity';
import { Teacher } from './teacher.entity';
import { User } from './user.entity';

@Entity('students')
export class Student extends User {
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @Length(1, 100)
  instrument?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  notes?: string;

  @Column({ name: 'skill_level', length: 50, nullable: true })
  @IsOptional()
  @Length(1, 50)
  skillLevel?: string; // beginner, intermediate, advanced

  @Column({ name: 'teacher_id', nullable: true })
  teacherId?: string;

  @ManyToOne(() => Teacher, { nullable: true })
  @JoinColumn({ name: 'teacher_id' })
  teacher?: Teacher;

  @OneToMany(() => Lesson, (lesson) => lesson.student)
  lessons: Lesson[];
}
