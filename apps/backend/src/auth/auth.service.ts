import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student, Teacher, User, UserRole } from '../entities';
import { LoginDto, RegisterDto } from './dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<{ user: User; role: UserRole } | null> {
    // Check in students table first
    let user = await this.studentRepository.findOne({ where: { email } });
    if (user && (await user.validatePassword(password))) {
      return { user, role: UserRole.STUDENT };
    }

    // If not found in students, check teachers table
    user = await this.teacherRepository.findOne({ where: { email } });
    if (user && (await user.validatePassword(password))) {
      return { user, role: UserRole.TEACHER };
    }

    return null;
  }

  async login(loginDto: LoginDto) {
    const result = await this.validateUser(loginDto.email, loginDto.password);

    if (!result) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { user, role } = result;

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    // Check if user already exists in either students or teachers tables
    const existingStudent = await this.studentRepository.findOne({
      where: { email: registerDto.email },
    });
    const existingTeacher = await this.teacherRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingStudent || existingTeacher) {
      throw new ConflictException('User with this email already exists');
    }

    // Create user based on role
    let user: User;
    let role: UserRole;

    if (registerDto.role === UserRole.TEACHER) {
      user = this.teacherRepository.create({
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        email: registerDto.email,
        password: registerDto.password,
      });
      await this.teacherRepository.save(user);
      role = UserRole.TEACHER;
    } else {
      user = this.studentRepository.create({
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        email: registerDto.email,
        password: registerDto.password,
      });
      await this.studentRepository.save(user);
      role = UserRole.STUDENT;
    }

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: role,
      },
    };
  }

  async findById(id: string): Promise<{ user: User; role: UserRole } | null> {
    // Check in students table first
    let user = await this.studentRepository.findOne({ where: { id } });
    if (user) {
      return { user, role: UserRole.STUDENT };
    }

    // If not found in students, check teachers table
    user = await this.teacherRepository.findOne({ where: { id } });
    if (user) {
      return { user, role: UserRole.TEACHER };
    }

    return null;
  }
}
