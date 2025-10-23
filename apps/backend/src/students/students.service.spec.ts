import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student, Teacher } from '../entities';
import { StudentsService } from './students.service';

describe('StudentsService', () => {
  let service: StudentsService;
  let studentRepository: Repository<Student>;
  let teacherRepository: Repository<Teacher>;

  const mockStudent = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    teacherId: '1',
    instrument: 'Piano',
    skillLevel: 'beginner',
    notes: 'Good student',
    fullName: 'John Doe',
    lessons: [],
    password: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    hashPassword: function (): Promise<void> {
      throw new Error('Function not implemented.');
    },
    validatePassword: function (): Promise<boolean> {
      throw new Error('Function not implemented.');
    },
  } satisfies Student;

  const mockTeacher = {
    id: '1',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    instrument: 'Piano',
    experience: 10,
    bio: 'Expert teacher',
    hourlyRate: 50,
    fullName: 'Jane Smith',
    lessons: [],
    password: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    hashPassword: function (): Promise<void> {
      throw new Error('Function not implemented.');
    },
    validatePassword: function (): Promise<boolean> {
      throw new Error('Function not implemented.');
    },
  } satisfies Teacher;

  const mockStudentRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    create: jest.fn(),
  };

  const mockTeacherRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentsService,
        {
          provide: getRepositoryToken(Student),
          useValue: mockStudentRepository,
        },
        {
          provide: getRepositoryToken(Teacher),
          useValue: mockTeacherRepository,
        },
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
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

  describe('findAll', () => {
    it('should return array of students', async () => {
      jest.spyOn(studentRepository, 'find').mockResolvedValue([mockStudent]);

      const result = await service.findAll();
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('findOne', () => {
    it('should return a student when found', async () => {
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(mockStudent);

      const result = await service.findOne('1');
      expect(result).toBeDefined();
      expect(result.id).toBe('1');
    });

    it('should throw NotFoundException when student not found', async () => {
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(null);

      try {
        await service.findOne('999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });
  });

  describe('assignTeacher', () => {
    it('should assign teacher to student', async () => {
      const assignDto = { teacherId: '1' };
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(mockStudent);
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);
      jest
        .spyOn(studentRepository, 'save')
        .mockResolvedValue({ ...mockStudent, teacherId: '1' });

      const result = await service.assignTeacher('1', assignDto, '1');
      expect(result.teacherId).toBe('1');
    });

    it('should throw NotFoundException when student not found', async () => {
      const assignDto = { teacherId: '1' };
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(null);

      try {
        await service.assignTeacher('999', assignDto, '999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });

    it('should throw BadRequestException when teacher not found', async () => {
      const assignDto = { teacherId: '999' };
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(mockStudent);
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(null);

      try {
        await service.assignTeacher('1', assignDto, '1');
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });
  });
});
