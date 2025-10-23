import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('admins')
export class Admin {
  @PrimaryColumn()
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id' })
  user: User;

  @Column({ name: 'permission_level', default: 'standard' })
  permissionLevel: string; // 'standard', 'super'

  @Column({ name: 'department', nullable: true })
  department?: string;

  @Column({ name: 'can_manage_users', default: true })
  canManageUsers: boolean;

  @Column({ name: 'can_manage_lessons', default: true })
  canManageLessons: boolean;

  @Column({ name: 'can_view_reports', default: true })
  canViewReports: boolean;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
