import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student, Teacher } from '../entities';
import { TeachersService } from './teachers.service';

describe('TeachersService', () => {
  let service: TeachersService;
  let teacherRepository: Repository<Teacher>;
  let studentRepository: Repository<Student>;

  const mockTeacher = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    fullName: 'John Doe',
    email: 'john@example.com',
    instrument: 'Piano',
    experience: 5,
    bio: 'Experienced piano teacher',
    hourlyRate: 50,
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

  const mockStudent = {
    id: '2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    teacherId: '1',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeachersService,
        {
          provide: getRepositoryToken(Teacher),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Student),
          useValue: {
            find: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TeachersService>(TeachersService);
    teacherRepository = module.get<Repository<Teacher>>(
      getRepositoryToken(Teacher),
    );
    studentRepository = module.get<Repository<Student>>(
      getRepositoryToken(Student),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of teachers', async () => {
      jest.spyOn(teacherRepository, 'find').mockResolvedValue([mockTeacher]);

      const result = await service.findAll();
      expect(result).toEqual([mockTeacher]);
      expect(teacherRepository.find).toHaveBeenCalledWith({
        select: [
          'id',
          'firstName',
          'lastName',
          'email',
          'instrument',
          'experience',
          'bio',
          'hourlyRate',
          'createdAt',
        ],
      });
    });
  });

  describe('findOne', () => {
    it('should return a teacher when found', async () => {
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);

      const result = await service.findOne('1');
      expect(result).toBeDefined();
      expect(result.id).toBe('1');
    });

    it('should throw NotFoundException when teacher not found', async () => {
      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(null);

      try {
        await service.findOne('999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });
  });

  describe('update', () => {
    it('should update teacher when user is admin', async () => {
      const updateData = { instrument: 'Guitar' };
      const updatedTeacher = { ...mockTeacher, ...updateData };

      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);
      jest.spyOn(teacherRepository, 'save').mockResolvedValue(updatedTeacher);

      const result = await service.update('1', updateData, '1');
      expect(result).toBeDefined();
      expect(result.instrument).toBe('Guitar');
    });

    it('should throw ForbiddenException when user tries to update other teacher', async () => {
      const updateData = { instrument: 'Guitar' };

      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);

      try {
        await service.update('1', updateData, '2');
      } catch (error) {
        expect(error).toBeInstanceOf(ForbiddenException);
      }
    });
  });

  describe('getMyStudents', () => {
    it('should return students assigned to teacher', async () => {
      jest
        .spyOn(studentRepository, 'find')
        .mockResolvedValue([mockStudent] as Student[]);

      const result = await service.getMyStudents('1');
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result[0].id).toBe('2');
      expect(studentRepository.find).toHaveBeenCalledWith({
        where: { teacherId: '1' },
        select: [
          'id',
          'firstName',
          'lastName',
          'email',
          'instrument',
          'skillLevel',
          'notes',
          'createdAt',
        ],
      });
    });
  });
});
