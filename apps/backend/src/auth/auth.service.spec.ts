import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student, Teacher, UserRole } from '../entities';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let studentRepository: Repository<Student>;
  let teacherRepository: Repository<Teacher>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(Teacher),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Student),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    studentRepository = module.get<Repository<Student>>(
      getRepositoryToken(Student),
    );
    teacherRepository = module.get<Repository<Teacher>>(
      getRepositoryToken(Teacher),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user and role if student credentials are valid', async () => {
      const mockStudent = {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date(),
        instrument: 'piano',
        notes: 'beginner student',
        skillLevel: 'beginner',
        teacherId: undefined,
        teacher: undefined,
        lessons: [],
        validatePassword: jest.fn().mockResolvedValue(true),
        hashPassword: jest.fn(),
        get fullName() {
          return `${this.firstName} ${this.lastName}`;
        },
      } satisfies Student & { validatePassword: jest.Mock };

      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(mockStudent);
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(null);

      const result = await service.validateUser('test@example.com', 'password');
      expect(result).toEqual({ user: mockStudent, role: UserRole.STUDENT });
    });

    it('should return user and role if teacher credentials are valid', async () => {
      const mockTeacher = {
        id: '2',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'teacher@example.com',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date(),
        instrument: 'guitar',
        experience: 5,
        bio: 'experienced teacher',
        hourlyRate: 50,
        lessons: [],
        validatePassword: jest.fn().mockResolvedValue(true),
        hashPassword: jest.fn(),
        get fullName() {
          return `${this.firstName} ${this.lastName}`;
        },
      } satisfies Teacher & { validatePassword: jest.Mock };

      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);

      const result = await service.validateUser(
        'teacher@example.com',
        'password',
      );
      expect(result).toEqual({ user: mockTeacher, role: UserRole.TEACHER });
    });

    it('should return null if credentials are invalid', async () => {
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(null);

      const result = await service.validateUser('test@example.com', 'password');
      expect(result).toBeNull();
    });
  });
});
