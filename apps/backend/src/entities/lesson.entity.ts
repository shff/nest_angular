import { IsDateString, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LessonStatus } from './lesson-status.enum';
import { Student } from './student.entity';
import { Teacher } from './teacher.entity';

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'teacher_id' })
  @IsNotEmpty()
  teacherId: string;

  @Column({ name: 'student_id' })
  @IsNotEmpty()
  studentId: string;

  @Column({ name: 'start_time', type: 'timestamp' })
  @IsNotEmpty()
  @IsDateString()
  startTime: Date;

  @Column({ name: 'end_time', type: 'timestamp' })
  @IsNotEmpty()
  @IsDateString()
  endTime: Date;

  @Column({
    type: 'enum',
    enum: LessonStatus,
    default: LessonStatus.REQUESTED,
  })
  @IsEnum(LessonStatus)
  status: LessonStatus;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  notes?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  subject?: string;

  @ManyToOne(() => Teacher, { eager: true })
  @JoinColumn({ name: 'teacher_id' })
  teacher: Teacher;

  @ManyToOne(() => Student, { eager: true })
  @JoinColumn({ name: 'student_id' })
  student: Student;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  get duration(): number {
    return Math.round(
      (this.endTime.getTime() - this.startTime.getTime()) / (1000 * 60),
    ); // duration in minutes
  }

  get isUpcoming(): boolean {
    return this.startTime > new Date();
  }

  get isPast(): boolean {
    return this.endTime < new Date();
  }
}
