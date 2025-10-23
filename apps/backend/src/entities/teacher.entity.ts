import { IsNumber, IsOptional, Length, Min } from 'class-validator';
import { Column, Entity, OneToMany } from 'typeorm';
import { Lesson } from './lesson.entity';
import { User } from './user.entity';

@Entity('teachers')
export class Teacher extends User {
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @Length(1, 100)
  instrument?: string;

  @Column({ type: 'int', nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  experience?: number; // years of experience

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  bio?: string;

  @Column({
    name: 'hourly_rate',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  hourlyRate?: number;

  @OneToMany(() => Lesson, (lesson) => lesson.teacher)
  lessons: Lesson[];
}
