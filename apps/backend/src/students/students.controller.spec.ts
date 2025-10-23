import { Test, TestingModule } from '@nestjs/testing';
import { Student } from '../entities';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

describe('StudentsController', () => {
  let controller: StudentsController;
  let service: StudentsService;

  const mockStudent = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    instrument: 'Piano',
    skillLevel: 'beginner',
    notes: 'Good student',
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
    fullName: '',
  } satisfies Student;

  const mockStudentsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    assignTeacher: jest.fn(),
    removeTeacher: jest.fn(),
    searchStudents: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentsController],
      providers: [
        {
          provide: StudentsService,
          useValue: mockStudentsService,
        },
      ],
    }).compile();

    controller = module.get<StudentsController>(StudentsController);
    service = module.get<StudentsService>(StudentsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of students', async () => {
      jest.spyOn(service, 'searchStudents').mockResolvedValue([mockStudent]);

      const result = await controller.findAll();
      expect(result).toBeDefined();
      expect(service.searchStudents).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a student', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockStudent);

      const result = await controller.findOne('1');
      expect(result).toBeDefined();
      expect(service.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('service methods', () => {
    it('should have assignTeacher method', () => {
      expect(service.assignTeacher).toBeDefined();
    });
  });
});
